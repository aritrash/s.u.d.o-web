use serde::Serialize;
use uuid::Uuid;

#[derive(Clone, Debug, Serialize)]
pub struct Player {
    pub id: Uuid,
    pub x: f32,
    pub y: f32,
}

impl Player {
    pub fn new() -> Self {
        Self { id: Uuid::new_v4(), x: 400.0, y: 300.0 }
    }
}
