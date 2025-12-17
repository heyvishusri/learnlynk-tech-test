##### \*_\*\*\*\*The SQL schema is written to be directly executable in Supabase._

\*I did not deploy it, as the assignment only required schema design.\*\*\*\*

Edge Function written as per Supabase standards but not deployed.

### Design Choices

- Kept schema minimal to reflect an MVP-stage product
- Used check constraints for task type safety
- Added indexes only where required by queries
- Avoided over-engineering frontend logic

### What I Would Add With More Time

- Task pagination and filtering
- Better error messaging in UI
- Unit tests for Edge Functions
- Audit logs for task status changes
