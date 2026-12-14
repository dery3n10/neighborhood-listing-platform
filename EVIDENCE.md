## Chaos & Resilience Drill Log

I adapted the assignment guide to my existing Next.js and Supabase app. I simulated a listings outage in browser DevTools on localhost without stopping Supabase or changing the deployed site.

| Check | What I observed | Result |
| --- | --- | --- |
| Before the change | I blocked `/api/properties`. The homepage, filters, and sponsors stayed visible. The listings section showed an error and told me to refresh. | Baseline recorded |
| Error after the change | With the request blocked, the listings section showed an error and a Try again button. | Pass |
| Recovery | I unblocked the request and used Try again. Demo Garden Cottage returned without a page refresh. | Pass |
| Screen reader alert | Windows Narrator read that the properties could not load and that I could try again without refreshing. | Pass |
| Regression checks | All 19 existing automated tests passed, and the production build succeeded. | Pass |

The test simulated a blocked browser request, not a real database outage. I did not test the broken-image fallback, BullMQ sync retries, or the guide’s full screen-reader checklist.