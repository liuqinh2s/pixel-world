CREATE TABLE camp_room (
 code TEXT PRIMARY KEY,
 owner TEXT NOT NULL,
 beat INTEGER NOT NULL,
 revision INTEGER NOT NULL DEFAULT 0,
 frame TEXT NOT NULL DEFAULT ''
);
--> statement-breakpoint
CREATE INDEX camp_room_timeout ON camp_room(beat);
--> statement-breakpoint
CREATE TABLE camp_guest (
 code TEXT NOT NULL REFERENCES camp_room(code) ON DELETE CASCADE,
 identity TEXT NOT NULL,
 beat INTEGER NOT NULL,
 packet TEXT NOT NULL,
 PRIMARY KEY(code, identity)
);
