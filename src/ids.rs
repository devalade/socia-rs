//! Random identifiers and per-request nonces.

/// 16 hex chars, enough entropy for local row ids.
pub fn new_id() -> String {
    let mut bytes = [0u8; 8];
    rand::fill(&mut bytes);
    bytes.iter().map(|b| format!("{b:02x}")).collect()
}

/// 16 hex chars from 8 random bytes. Used to build untrusted-data tags whose name
/// cannot be guessed by imported content.
pub fn nonce() -> String {
    new_id()
}
