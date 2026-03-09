## Packages
date-fns | Date manipulation for calendar and booking logic
react-day-picker | Calendar component for selecting dates
recharts | Charts for the admin dashboard overview
framer-motion | Smooth animations for page transitions and modals

## Notes
- Using `date-fns` for all date formatting and manipulation.
- `react-day-picker` is used for the calendar view in the booking flow.
- Admin dashboard uses `recharts` for visualization of stats.
- Authentication state is managed via `use-auth.ts` hook (to be created).
- All API requests use the hooks generated in `client/src/hooks/`.
