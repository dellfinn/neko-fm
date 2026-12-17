CREATE TABLE presence (
 room TEXT NOT NULL, token TEXT NOT NULL, slot INTEGER NOT NULL CHECK(slot BETWEEN 0 AND 4),
 joined INTEGER NOT NULL, seen INTEGER NOT NULL, wave INTEGER NOT NULL DEFAULT 0,
 PRIMARY KEY (room,token), UNIQUE(room,slot)
);
--> statement-breakpoint
CREATE INDEX presence_seen ON presence(seen);
