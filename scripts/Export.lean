/-
Copyright (c) 2026 Tony Yan. All rights reserved.
Released under Apache 2.0 license.
-/
import Lean

/-! Export the changed declarations and newly reached upstream constants of a
built six-library environment. The documented names and previous graph are
provided by refresh.py. Each input name must exist in the compiled modules. -/

open Lean Meta

def kindOf (env : Environment) (c : ConstantInfo) : MetaM String := do
  if env.isProjectionFn c.name then return "projection"
  if ← isInstance c.name then return "instance"
  match c with
  | .thmInfo _ => return "theorem"
  | .axiomInfo _ => return "axiom"
  | .opaqueInfo _ => return "opaque"
  | .ctorInfo _ => return "constructor"
  | .inductInfo _ =>
    if isClass env c.name then return "class"
    return if isStructure env c.name then "structure" else "inductive"
  | .defnInfo d => return if d.hints.isAbbrev then "abbrev" else "def"
  | _ => return "constant"

def visible (env : Environment) (c : ConstantInfo) : Bool :=
  !c.name.isInternalDetail && !isPrivateName c.name &&
  !isAuxRecursor env c.name && !isNoConfusion env c.name &&
  !(c matches .recInfo _) &&
  ((declRangeExt.find? env c.name).isSome || env.isProjectionFn c.name ||
   (c matches .ctorInfo _) || (c matches .axiomInfo _))

/-- The low bits of an edge record a use in the type (1), body (2) and
through a hidden helper (4). Keep all applicable bits for a given target. -/
def uses (env : Environment) (known : Std.HashSet String) (root : Name) :
    Std.HashMap Name Nat := Id.run do
  let mut seen : Std.HashSet (Name × Nat) := {}
  let mut edges : Std.HashMap Name Nat := {}
  let mut todo := #[(root, 0)]
  while let some (n, bits) := todo.back? do
    todo := todo.pop
    if seen.contains (n, bits) then continue
    seen := seen.insert (n, bits)
    let some c := env.find? n | continue
    if bits != 0 && (known.contains n.toString || visible env c) then
      if n != root then edges := edges.insert n (edges.getD n 0 ||| bits)
      continue
    let typ := if bits == 0 then 1 else bits ||| 4
    let body := if bits == 0 then 2 else bits ||| 4
    for k in c.type.getUsedConstants do todo := todo.push (k, typ)
    if let some v := c.value? (allowOpaque := true) then
      for k in v.getUsedConstants do todo := todo.push (k, body)
    if let .inductInfo d := c then
      -- Constructor fields belong to the declaration of the inductive.
      for ctor in d.ctors do
        if let some k := env.find? ctor then
          for dep in k.type.getUsedConstants do todo := todo.push (dep, typ)
    if let .recInfo d := c then todo := todo.push (d.getMajorInduct, body)
  return edges

def emit (todo : Array Name) (known : Std.HashSet String) (out : IO.FS.Handle) : MetaM Unit := do
  let env ← getEnv
  let mut queue := todo
  let mut seen := known
  for n in todo do seen := seen.insert n.toString
  let mut i := 0
  while i < queue.size do
    let n := queue[i]!
    let some c := env.find? n | throwError "Missing declaration {n}"
    let some idx := env.getModuleIdxFor? n | throwError "No module for {n}"
    let m := env.header.moduleNames[idx.toNat]!
    let line := ((declRangeExt.find? env n).map (·.range.pos.line)).getD 0
    let mut deps := #[]
    let edges := (uses env known n).toArray.qsort fun a b => Name.lt a.1 b.1
    for (k, mode) in edges do
      deps := deps.push (Json.arr #[toJson k.toString, toJson mode])
      if !seen.contains k.toString then
        seen := seen.insert k.toString
        queue := queue.push k
    let mut axs := #[]
    if i < todo.size then
      for a in ← collectAxioms n do
        unless [``propext, ``Classical.choice, ``Quot.sound].contains a do
          throwError "{n} depends on {a}"
        axs := axs.push a.toString
    let row := Json.arr #[toJson n.toString, toJson m.toString, toJson line,
      toJson (← kindOf env c), .arr deps, toJson axs]
    out.putStrLn row.compress
    i := i + 1

unsafe def main (args : List String) : IO Unit := do
  let input :: known :: result :: modules := args
    | throw <| IO.userError "usage: Export.lean changed.txt known.txt output.jsonl MODULE..."
  initSearchPath (← findSysroot)
  enableInitializersExecution
  let imports := modules.toArray.map fun s => ({module := s.toName} : Import)
  let env ← importModules imports {} (loadExts := true)
  let names := (← IO.FS.lines input).map String.toName
  let old : Std.HashSet String := .ofArray (← IO.FS.lines known)
  IO.FS.withFile result .write fun out => do
    discard <| Meta.MetaM.toIO (emit names old out)
      { fileName := "", fileMap := default, maxHeartbeats := 0 } { env }
