#!/bin/sh
# Build tower-physics.wasm and put it where the page loads it. Needs rustup, which fetches the rest.
set -e
cd "$(dirname "$0")"
home="${CARGO_HOME:-$HOME/.cargo}"
# No folder of this computer belongs in the file, and without them everyone builds the same one.
RUSTFLAGS="-C target-feature=+simd128 --remap-path-prefix=$home=/cargo --remap-path-prefix=$(pwd)=/tower-physics" \
  cargo build --release --locked --target wasm32-unknown-unknown
install -m 644 target/wasm32-unknown-unknown/release/tower_physics.wasm ../site/explorer/vendor/tower-physics.wasm
