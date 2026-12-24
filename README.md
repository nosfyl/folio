# %folio

*Everything ~nosfyl publishes, drawn in one field of points.*

**See it:** [nosfyl.tylerirl.com/folio](https://nosfyl.tylerirl.com/folio)

![The star on its horizon, with every app in orbit](docs/star.png)

A public page for a ship's front door. A few thousand points make the star, then scatter and settle into each app as you scroll: windows, a waveform, a galaxy, a slot machine.

- **It keeps itself.** The list is whatever %treaty says the ship publishes, with each desk's own title, description, version and date. Publish an app and it's in orbit; withdraw it and it's gone
- **New apps need no drawing.** Without one, the points take the shape of the app's icon
- **Public, and only that.** Anyone can read it, and it never names a desk that isn't published
- No requests to anyone else: icons and fonts come from the ship

Folio isn't published itself. It's made for one star, but the code is here if you want to give yours one.

## Working on it

- `desk/app/folio.hoon`: the list, the icons, the page
- `desk/web/figures.js`: what the points can be, one function per desk name. `desk/web/app.js`: the page and the flight between figures
- `./dev.sh`: push to the dev ship. A ship that publishes nothing can try it on its own desks: `:folio [%demo ~[%vantage %drift]]`, and `:folio [%demo ~]` to stop

MIT. The fonts, Share Tech Mono and JetBrains Mono, are under the [OFL](desk/web/OFL.txt).
