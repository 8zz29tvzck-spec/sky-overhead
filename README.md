# Sky overhead

A live plane-spotting display for a phone Home Screen or an 800×480 wall frame. Shows the nearest aircraft with split-flap airport codes, a photo of that exact airframe in its real livery, and altitude, speed and distance.

The page has no built-in location. Add yours to the link:

    https://<this site>/?lat=-33.86&lon=151.21&place=Home

Other options: `radius` (nautical miles, default 15), `demo=1` (sample planes), `theme=day|night` (default switches by Sydney time).

Data: [airplanes.live](https://airplanes.live) for positions, with [adsb.fi](https://adsb.fi) and [adsb.lol](https://api.adsb.lol) (500 requests a day) as fallbacks, [adsbdb](https://www.adsbdb.com) for routes. Both free, no key. Routes are crowd-sourced, so some will be wrong. Aircraft photos come from [Planespotters.net](https://www.planespotters.net) by registration, shown unmodified with the photographer credited and linked.
