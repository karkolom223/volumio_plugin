# Track Cleaner UI

The same as [Track Cleaner](../track_cleaner) plus a **delete icon in the Volumio
interface**, to the right of the search field on every screen. On a web radio the
icon blocks the station; on a music file it deletes the file from disk (after a
confirmation and only inside the folders you allow).

It is **not submitted to the plugin store**: it patches `index.html` in
`/volumio/http`, which the official repository does not allow. Use it on your own
risk, disable it before a Volumio update, and do not run it together with Track
Cleaner.

## What it does

- **Delete icon.** One click on the bin next to the search field:
  - on a **web radio** it blocks the playing station;
  - on a **music file** it asks once and deletes the file from disk;
  - on anything else it shows a short message and does nothing.
- **Blocked stations disappear** from the built-in web radio lists and from search.
  Your own lists ("My Web Radios", "Favourites") are never filtered.
- **Dead stations are found automatically.** Once a day, or on demand, the plugin
  opens the radio screen and its top level folders by itself, remembers the
  stations, and checks whether they still deliver audio. A station that fails
  several checks in a row is hidden; when it comes back it is shown again. If
  almost every station fails at once, the plugin assumes the network is down and
  changes nothing.
- **Deleting a file cleans up after it.** The file goes first, then the plugin
  removes the track from the Volumio queue, from saved playlists, from favourites
  and from Volumio's **Last 100** list, and asks MPD to refresh the library.
- **Only audio files are deleted, only inside the folders you list.** The list is
  empty by default, so deleting is off until you add a folder.

## The delete icon

The icon is added to the Volumio interface while the plugin runs:

- the plugin adds one `<script>` line between the markers
  `track_cleaner_ui:begin` / `track_cleaner_ui:end` to `index.html` of the
  interfaces in `/volumio/http` (`www3` Contemporary, `www` Classic, `www4`
  Manifest) and copies `track_cleaner_ui.js` next to it;
- the original `index.html` is saved once in the plugin's configuration folder;
- when the plugin is stopped or removed, both the script and the line are taken
  out again.

After the first start, reload the page with **Ctrl+F5**. The switch is in the plugin
settings, section **Interface button**.

**Before a Volumio update, disable the plugin** so `index.html` is restored. Enable
it again after the update and reload the page.

## Settings

**Settings → Plugins → Installed plugins → Track Cleaner UI → Settings.**

There you can:

- switch the interface button on or off;
- block and unblock stations;
- check the stations now;
- see and edit the list of music folders where deleting is allowed;
- switch **Ask before deleting a file** on or off.

The icon reads the confirmation setting immediately; no page reload is needed.

## Screenshots

![Settings page](images/screenshot-1.png)

## Installation

### From the GitHub repository (recommended)

```bash
git clone https://github.com/karkolom223/volumio_plugin.git
cd volumio_plugin/track_cleaner_ui
volumio plugin install
```

### From a zip

```bash
scp track_cleaner_ui.zip volumio@volumio.local:/tmp/
ssh volumio@volumio.local
cd /tmp && unzip track_cleaner_ui.zip && cd track_cleaner_ui
volumio plugin install
```

Then:

1. disable the old Track Cleaner or Remove Track, if installed;
2. enable **Track Cleaner UI** in **Settings → Plugins → Installed plugins**;
3. open its settings, add at least one music folder, and switch the interface
   button on;
4. reload the Volumio page with **Ctrl+F5**.

## Updating

```bash
cd volumio_plugin
git pull
```

Then disable the plugin in the plugin manager (this restores `index.html`), run
`volumio plugin install` again in `track_cleaner_ui`, enable it and reload the page.
If you update from a zip, unzip the new archive over the old folder and do the same.

## Uninstall

Disable and remove the plugin in the plugin manager. The `index.html` patch and the
copied script are removed. Files you deleted are not restored. The plugin's own
`blocklist.json` and `state.json` stay in its configuration folder.

## Known limits

- The station filter works on the built-in **Web Radio** plugin; other radio plugins
  keep their own lists.
- Stations are collected from the radio screen and its top level folders, one level
  deep. Deeper categories (by genre, by country) are not walked.
- **Last 100** is a core Volumio plugin (`music_service/last_100`) with no public
  removal method. The plugin filters `/data/laststates.json` directly, without
  `sudo`. If that file is not writable, the entry stays until it is pushed out by
  100 newer plays; the file on disk is deleted either way.
- Other places may keep a stale entry until Volumio notices that the file is gone.

## Requirements

- Volumio 4 (Debian 12 "Bookworm"), architectures `amd64` or `armhf`.
- The built-in **Web Radio** plugin (its methods are wrapped in memory and restored
  on stop).
- No extra packages and no custom `sudoers` rules. When `/volumio/http` is not
  writable for the `volumio` user, the plugin uses the `/bin/cp` rule that Volumio
  already allows.

## Files

The plugin keeps its data in its own configuration folder:

- `blocklist.json` — the `manual` and `dead` station lists, readable and editable;
- `state.json` — the registry of known stations and check results;
- a backup of the original `index.html`.

Apart from the interface patch described above, it writes nothing under `/volumio`.

## License

MIT (see [LICENSE](LICENSE)).
