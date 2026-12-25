# Sky overhead

A live plane-spotting display for a phone Home Screen or an 800×480 wall frame. Shows the nearest aircraft with split-flap airport codes, a side view in its airline's livery, and altitude, speed and distance.

- **Main view:** where to look and when the plane will be closest, how far along its route it is, and a small radar.
- **Details:** tap the plane to see its registration, owner, size, seats and range, follow its flight, or get an alert next time it comes.
- **Find:** point the phone at the sky and plane names appear where the planes are, over the camera picture if it is allowed (the picture never leaves the phone). The sun and moon are marked too, which shows whether the compass is right; drag to correct it. Without a motion sensor, drag to look around.
- **Radar:** every plane within 28, 56 or 93 km, the coastline (Australia and New Zealand), nearby airports, and the next plane due to pass close by. Tap a plane to put it on the display for five minutes. Slide back up to an hour, for as long as the page has been open, to see which plane that was.
- **Board:** arrivals and departures at the airports within 70 km, with estimated times. While it is open it asks for planes within 150 nautical miles once a minute.
- **Follow a flight** (in Board): type a flight number, or tap one on the board, to see where it is anywhere in the world, with its route on a globe, and when it should land. With alerts on, it says so 30, 60 or 90 minutes before landing. Share sends a link (`?follow=QFA2`) that opens straight on that flight.
- **Alerts** (in Settings, off to begin with): a banner, chime or spoken message when a plane you chose is coming. Works while the page is open. Sounds stay off from 10pm to 7am unless you change that.
- **Collection** (in Log): every aircraft type and airline seen from here, kept only on the device.
- **Weather:** the temperature by the clock, and a note when a plane is probably behind cloud, from Open-Meteo.
- **Log:** (with a chart of new planes each hour) what just passed and when, plus daily counts, for planes that came within 10 km while the page was open. It is kept only on the device.
- **Settings:** location, units, airline flights only, and light or dark.

The page asks where you are each time it is opened: your phone's location, your last address, or a new one. For a wall frame, put a fixed place in the link and it won't ask:

    https://<this site>/?lat=-33.86&lon=151.21&place=Home

Other options: `radius` (nautical miles, default 15), `demo=1` (sample planes), `theme=day|night` (default switches by Sydney time).

Positions come through the relay from the first of these that answers: [adsb.lol](https://adsb.lol) with a key, [FlyItalyADSB](https://flyitalyadsb.com) with a key, [adsb.fi](https://adsb.fi), adsb.lol without a key, [AvioADSB](https://avioadsb.org), then [OpenSky](https://opensky-network.org). If the relay fails or is slow, the page asks AvioADSB directly, up to 95 times a day. The page paces itself to the allowance of the source in use and works out where each plane has got to between updates. Routes and aircraft owners come from [adsbdb](https://www.adsbdb.com). Routes are crowd-sourced, so an airport that doesn't fit what the plane is doing is left blank.

## Live data relay

The flight feeds don't let web pages read them directly, so live data goes through a small Cloudflare Worker (free plan is plenty).

1. In Cloudflare, create a Worker from the Hello World template and deploy it.
2. Edit its code, replace everything with [`proxy/worker.js`](proxy/worker.js), and deploy again.
3. Put the Worker's address (e.g. `https://sky-relay.yourname.workers.dev`) in `PROXY` in `index.html`, or add `&proxy=<address>` to your link.

4. Recommended: add free keys under the Worker's Settings > Variables and Secrets, as `ADSB_LOL_KEY` and `FLYITALY_KEY`. Without a key, adsb.lol counts requests by internet address, and a Worker shares its address with other people's Workers.

Open `https://<your-worker>.workers.dev/?status` to see the version running and the sources it can use. The Worker only answers this site, shares one request between viewers for 25 seconds, leaves a source alone for a while after it refuses, and repeats its last answer for up to 5 minutes if every source fails.
