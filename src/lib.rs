//! SOCIA library: everything the local server needs, exposed for integration
//! tests. The binary in `main.rs` is a thin bootstrap around this.

pub mod ai;
pub mod audit;
pub mod config;
pub mod db;
pub mod domain;
pub mod engine;
pub mod ids;
pub mod repo;
pub mod routes;
pub mod views;
