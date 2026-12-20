# Daily Challenge is derived from the date on the client

The Daily Challenge for a Challenge Day is computed in the browser by a seeded pseudo-random generator over a pool of valid quiz setups, keyed by the player's local date (`YYYY-MM-DD`) plus a generator version. We chose this over a hand-curated schedule (needs constant refilling) and a Firestore-published daily document (needs a backend/admin step and breaks offline play), because it needs no maintenance or server and still gives every player the same challenge on the same date.

## Consequences

- Changing the pool or algorithm changes which challenge future dates produce; such changes must bump the generator version.
- Each recorded Attempt stores its resolved setup, so history never changes retroactively; only Missed days are regenerated.
- Local dates mean a traveller may see the same Challenge Day twice or skip one; accepted as rare, and records are keyed by date so a Challenge Day can only be Completed once.
