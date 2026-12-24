# Sky overhead

A live plane-spotting display for a phone Home Screen or an 800×480 wall frame. Shows the nearest aircraft with split-flap airport codes, a side view in its airline's livery, and altitude, speed and distance.

- **Main view:** where to look and when the plane will be closest, how far along its route it is, and a small radar.
- **Radar:** every plane nearby. Tap one to put it on the display for five minutes.
- **Log:** what just passed and when, plus daily counts, for planes that came within 10 km while the page was open. It is kept only on the device.
- **Settings:** location, units, airline flights only, and light or dark.

By default the page uses your phone's location (you'll be asked once). To set a fixed place instead, add it to the link:

    https://<this site>/?lat=-33.86&lon=151.21&place=Home

Other options: `radius` (nautical miles, default 15), `demo=1` (sample planes), `theme=day|night` (default switches by Sydney time).

Positions come through the relay from [OpenSky](https://opensky-network.org), [adsb.fi](https://adsb.fi) or [adsb.lol](https://api.adsb.lol), whichever answers first. adsb.lol allows 500 requests a day, so the page paces itself and works out where each plane has got to between updates. Routes and aircraft owners come from [adsbdb](https://www.adsbdb.com). Routes are crowd-sourced, so an airport that doesn't fit what the plane is doing is left blank.

## Live data relay

The flight feeds don't let web pages read them directly, so live data goes through a small Cloudflare Worker (free plan is plenty).

1. In Cloudflare, create a Worker from the Hello World template and deploy it.
2. Edit its code, replace everything with [`proxy/worker.js`](proxy/worker.js), and deploy again.
3. Put the Worker's address (e.g. `https://sky-relay.yourname.workers.dev`) in `PROXY` in `index.html`, or add `&proxy=<address>` to your link.

The Worker only answers this site, and shares one feed request between viewers every 30 seconds. It leaves a feed alone for a while after it refuses, and repeats its last answer for up to 5 minutes if every feed is down.
