# Pin Generator (Windows desktop app)

## Run it
1. Install Node.js LTS from https://nodejs.org
2. Open a terminal in this folder and run:
   npm install
   npm start

## Build the Windows installer
   npm run build
Output goes to the `dist` folder: a setup .exe installer and a portable .exe.
(Optional: put an `icon.ico`, 256x256, in a `build` folder to set the app icon.)

Windows may show a SmartScreen warning for unsigned apps: choose "More info" then "Run anyway".

## Easiest: double-click build.bat
It installs everything, builds the app, and opens the dist folder with your .exe files.

## No installs: build in the cloud with GitHub
Upload this folder to a new GitHub repository, open the Actions tab, run "Build Windows exe",
then download the "pin-generator-windows" artifact (it contains the .exe files).

## Version 2
- Domain radio buttons, 16 title fonts (Windows system fonts), title-position buttons with previews
- Delete (x) on every pin, drag images onto any grid cell, live restyling after generating

## Version 3
- First word of each title on its own line
- Click any word on a pin (or "Edit text") to change its color or size, retype, delete, add words, start a new line
- 2-image grid; brand color picked automatically from each image (override with the color button, "Auto" to go back)
- No dark shading over photos for Top / Center / Bottom titles; optional text shadow

## Version 4
- Click a title: select the whole title (size, color, position; drag to move). Double-click a word: edit that word
- Title color defaults to black; auto brand colors become light tints so black text stays readable
- Domain: black text, no background by default, stretched across 90% of the width with a small bottom margin
- Title counter next to "Titles / keywords"

## Version 5
- Domain: white Georgia by default, independent font (selectable) and size
- Double-click on a word is now reliable; controls of the whole title and of one word are separated (the other group is greyed out)
- Text effects: border, shadow, glow, 3D, highlight, for the whole title or a single word; quick presets for all pins
- Default title: first word twice as big, white border

## Version 6
- Brand color section removed (block colors are still picked automatically from each image)
- Domain editable per pin in the edit popup (click the domain on the pin, or use the Domain section)
- 36 more popular fonts (Montserrat, Playfair Display, Lobster, Pacifico, Oswald, ...). They are downloaded once by
  `npm install` / `npm run build` (needs internet) into renderer/fonts and then work offline. Run `npm run fonts` to retry.
- Favorite fonts: tap the star on a font, favorites move to the start of the list
- 16 text effects as picture buttons (plus fine-tuning); new: sticker, neon, retro, long shadow, gradient, hollow, double border, italic, comic
- Titles are tags with a small x; text editor with a caret: type, delete, Enter for a new line

## Version 7
- Editor popup: Position section and the effect preset buttons removed (drag the title on the pin); "Fine-tune effects" always visible
- Sidebar order: Images, Titles, Size and grid, Title position, Font, Text effect, Title color, Domain
- 9:16 and 9-image grid are the defaults
- Titles: one big field, press Enter to turn text into a tag inside the field (no Add button)
- Font and Text effect lists show 3 rows, scroll for the rest

## Version 8
- 40 more Google fonts (92 fonts in total) with a search box; the font list lives in renderer/fonts-list.js
- New "Pin templates" section: 14 ready-made designs (layout + font + colors + effect + grid) with mini previews

## Version 9
- 27 more pin templates (41 in total) in five categories: Bold, Elegant, Collage, Minimal, Playful, with category filter buttons
- Five new effect looks used by the templates (gold gradient, sport slant, neon pink, ocean and candy gradients)

## Version 10
- 12-image grid; center title is the default position
- Pin templates grouped by niche (Home Decor, DIY & Crafts, Food & Recipes, Nails, Travel, Lifestyle, Beauty, Fashion, Fitness, Wedding)
- Font style filters (Bold, Serif, Sans, Script, Handwriting, Fun, Favorites)
- Logo upload (position + size, drag it in the editor); center guides (width/height) with snapping while dragging the title or logo
- Long titles wrap inside the title field and tags

## Version 11
- WordPress import: "Import images from a WordPress post…" button above the image drop zone
- Pick your site (DecorEscape, Polish & Plush, Sugar Flavors, or any other WordPress address), search or scroll your posts, click one:
  its featured image and every image inside the post are downloaded and added to the image library automatically (full size, no manual upload)
- Optional: replace the current images, add the post title as a title; the matching domain is selected for you
- Works with any public WordPress site through the standard REST API (`/wp-json`); downloads happen in the desktop app, so exported pins are never blocked by CORS

## Version 12
- New application logo (window, taskbar, installer and .exe icon, plus the header of the app). It is only the app icon, it is never drawn on pins.
  Source files: `build/icon.ico` (used by the Windows build) and `build/icon.png`. Replace them to use your own logo.
- Pin templates rebuilt: 62 advanced, niche-specific designs (Home Decor, DIY & Crafts, Food & Recipes, Nails, Travel, Lifestyle, Beauty, Fashion, Fitness, Wedding),
  inspired by pins that perform well on Pinterest: huge sticker headlines over photo collages, number badges, one label box per title line,
  stitched ribbons, arch windows, polaroids and tape, boarding passes, passport stamps, nail-shaped photo windows, gingham tablecloths, scalloped menu cards,
  magazine covers, diagonal sport blocks, neon frames, gold bridal frames, gallery frames
- Designs adapt to every grid (1 to 12 photos) and both pin sizes; every title word stays editable (click it, drag the title, change effects)
- A title that starts with a number ("27 Fall Nails") turns that number into a badge in the badge designs
- New "Template label / badge text" field (ribbon, tab, tag or badge text; use | to split lines)
- Bigger template previews (3 per row). The 59 older simple templates are still available under the "Classic" filter
- Templates live in `renderer/templates.js`

## Version 13
- Templates rebuilt to be practical, inspired by pins that perform well: the photos fill the pin and the headline is huge and readable
- Only your title and the domain are drawn now (no labels, badges text, tags or small captions); the "Template label" field is gone
- 66 designs in 10 niches, built from 8 layouts: sticker collage (huge outlined headline), label boxes (one box per line), number badge + dark fade,
  colour block header/footer with scallop / zigzag / wave / slant / dots edges, rounded card, stitched ribbon, diagonal block, text plate
- New "Grid: 3 images" option (one wide photo + two below)
- A number at the start of a title ("27 Fall Nails") becomes a round badge in the badge designs (click it to edit)
- The 59 older simple templates are still under the "Classic" filter

## Version 13.1 (AI titles branch)
- Free AI titles: after "Import images from a WordPress post" the app suggests **5 pin titles** made from the post title; every title contains the post's keyword
  (for "27 Fall Nail Ideas" the keyword is "Fall Nail Ideas"). The window opens by itself (untick "Suggest 5 AI titles" in the import window to skip it).
  You can also open it any time with "Suggest 5 titles with free AI" under Titles / keywords. Tick the titles you want, edit them if you like,
  then "Add selected to my titles" (or "Replace my titles") and click Generate pins: one pin per title.
- Costs nothing. Choose the source in the window:
  - **Built-in generator** (default): no account, no key, no internet; proven Pinterest title patterns around your exact keyword. Press "Generate" again for new ones.
  - **Google Gemini AI**: free key at https://aistudio.google.com/apikey (no credit card)
  - **Groq AI**: free key at https://console.groq.com/keys
  - **OpenRouter free models**: free key at https://openrouter.ai/keys
  - **Ollama on this PC**: install https://ollama.com and run `ollama pull llama3.2` (private, no key)
  Leave "Model" empty: the app picks a free model automatically, so it keeps working when providers rename models.
- Safe by design: the answer is checked, titles that miss the keyword are replaced by built-in ones, and if the AI service is down or the key is wrong you still get 5 titles.
  Keys are stored only on your PC (localStorage) and sent only to the service you picked, from the app itself (no browser CORS problems).
- 66 new templates (`renderer/templates.js`) + the 59 classic ones are wired in again; "Grid: 3 images" added; template numbers become badges.

## Version 14.1 (Amazon import branch)
- Import images from your Amazon storefront: "Import images from Amazon…" (under Images). Your storefront address is already filled in.
  1. "Open storefront window" opens a normal Amazon window inside the app (it remembers your sign-in).
  2. Sign in / answer Amazon's checks if asked, open one of your lists (or an idea), scroll down until the products are visible.
  3. "Grab images" reads the product images that are on screen. Open another list and grab again: the images add up.
  4. Untick what you don't want, choose "Full-size images" / "Add product names as titles", then "Import selected".
- The lists and ideas found on the page appear as buttons; clicking one opens it in the Amazon window.
- Works on any Amazon page (lists, ideas, search results, product pages) and on the other Amazon countries (amazon.co.uk, .de, .fr, .ca, ...).
- Nothing is crawled automatically and Amazon's pages are never fetched in the background: you browse, the app only reads what you have opened.
- Amazon's Associates rules say product images should come from SiteStripe / Amazon's own tools; check your agreement before using the images on Pinterest.

## Version 14.2 (Amazon import, background removal, Flat Lay)
- Amazon import, better:
  - The profile picture and everything under "More from <your name>" (the other lists of the store) are never imported any more; on a list only real product pictures count.
  - "Show my lists" shows your lists (with their cover pictures) inside the import window without opening the store. Click a list and its images load straight into the grid (one page per click, same sign-in as the Amazon window; a few seconds each). Lists you load add up, duplicates are skipped.
  - If Amazon asks a security question, open "Amazon shows a check" in the window once, answer it in the Amazon window, and try again.
- Background removal: imported images are cut out by default (transparent PNG, trimmed). Options: "Also remove soft shadows" and "Also clear holes (rings, handles)".
  Works offline, no AI service: Amazon pictures are shot on pure white. Pictures with a coloured background are left untouched (and counted in the message).
  "Remove white backgrounds from all images" (under the thumbnails) does the same for images you uploaded or got from WordPress.
- New category "Flat Lay": 10 outfit-board / flat-lay collage templates (cream, white, blush, sage, night, kraft, sky, gold frame, 5-item and 3-item boards).
  Your cut-outs are arranged like in the examples: big piece on the left, bag / shoes / cap / accessories around it, title top-right (script first word,
  small spaced capitals, thin line, heart). Works with 1 to 9 images, 2:3 and 9:16, and also with pictures that still have a white background.
- Titles can now mix fonts (first word in a script font, the rest in capitals) - used by the Flat Lay templates; every word stays editable.

## Version 14
- **Pinterest calendar** under the pins: add one pin ("+ Calendar") or all pins ("Add all to calendar"), then drag them onto days of a month calendar
  or use **Auto-schedule** (start date, pins per day, times). Click a pin in the calendar to edit its title, description, board, link, keywords, date and time.
- **Download CSV** in the Pinterest bulk-upload format: Title, Media URL, Pinterest board, Thumbnail, Description, Link, Publish date, Keywords.
  Publish times are converted to UTC (Pinterest requirement), files are split every 200 pins, and warnings show missing boards, links, media URLs, past dates or dates beyond 30 days.
- **Media URL**: Pinterest needs public image links. Image hosting settings: upload each pin image to your WordPress media library automatically
  (WordPress application password, remembered encrypted with Windows if you tick it), or use a URL prefix if you upload the exported images yourself.
- The link and description of each pin default to the imported WordPress post (link + excerpt). Defaults for board, keywords, description template and link are in "Defaults for new pins".
- The calendar is saved on your computer (IndexedDB), so it is still there when you reopen the app. Exported pins are marked and skipped next time.
- **Templates**: 130 designs (was 66). 8 new layouts: inset frame, scrapbook, washi-tape lines, arch window, spotlight, corner block, oval plate, speech bubble;
  new header/footer edges (torn paper, hill, petal), patterns (gingham, dots, stripes, grid, zigzag), badge shapes, flat bar ribbon

## Version 15
- Removed "Upload images to WordPress" (and its username / application password settings). The WordPress import of posts and images is unchanged.
- The "Edit text" button is now a pencil icon in the top-left corner of every pin.
- Calendar > "Sites: boards list and image URL format": for each site you can import its Pinterest boards from a .txt/.csv
  (one board per line, or "site,board" rows to fill several sites at once), pick a default board, and set the image URL format,
  for example `https://decorescape.com/wp-content/uploads/{year}/{month}/{name}` (`{name}` = pin title + .jpg; also `{slug}`, `{domain}`, `{year}`, `{month}`, `{day}`).
  Default format: `https://<site>/{name}`.
- Pin editor (calendar): the board is a drop-down of the site's boards or "Type a board name..."; the image URL is filled in automatically
  from the site format (it follows the title; type to override it, click "Auto" to go back).
- Every image is named after its pin title (`27-fall-nails-to-copy.jpg`, duplicates get -2, -3), when saving one pin, saving all, and in the calendar export.
  The CSV Media URL uses the same name.
- Maximum 10 pins per day: auto-schedule, drag and drop and the pin editor all enforce it.
- Pin templates: filter by number of photos (All, 1, 2, 3, 4, 6, 9, 12). Choosing a grid in the Grid menu shows the matching designs automatically,
  and clicking a grid chip sets the Grid menu. Every niche now has at least 3 designs for every grid (265 designs in total).
- The domain can be dragged on the pin in the editor (with the center guides), like the title and the logo. "Reset domain and position" puts it back.

## Version 16
- Default image URL: `https://<site>/wp-content/uploads/<pin-title>.jpg` (for example https://decorescape.com/wp-content/uploads/cozy-idea-one.jpg). Still editable per site.
- Logo feature removed (sidebar section and editor controls). The app icon is unchanged.
- Pin editor: clicking the title lets you change its font and size (whole title) and the font of a selected word; clicking the domain lets you change its font, color and size, and drag it.
- Calendar and CSV are now separate for every site: a tab per site, each with its own pins, defaults, schedule settings, boards, image URL format and CSV (`pinterest-pins-<site>.csv`).
  Pins are added to the calendar of their own domain automatically.
- A pin can be added to the calendar only once ("Already added"). Each pin has one date.
- Maximum 10 pins per day (per site). Pins cannot be scheduled in the past (calendar, drag and drop, editor and auto-schedule; slots already passed today are skipped).
- Every day with pins shows how many it has ("3 pins", red when the day is full).
- Export buttons: "Download CSV", "Save CSV + images folder" (the CSV and an `images` folder next to it) and "Save images only". Images are named after the pin titles.

## Version 17
- Pin editor: one set of controls (Text, Font, Color, Size) for everything. Choose what you edit with the Title / Word / Domain buttons
  (or just click the title, a word or the domain on the pin). Word shows "Add word / Delete word / Start on a new line", Domain shows "Reset domain, size and position".
  Fine-tune effects apply to the title or the selected word.
- Pin templates can be applied to some pins only: tick "Select" under one or more pins, then click a design and only those pins change
  (layout, font, colors, effect and photo count). "Apply to: All pins / Selected pins" can be switched by hand, with "Select all" and "Clear".
  With nothing selected a design applies to all pins as before.
- Calendar: click a day (or "+N more") to see all its pins in a window with time, title and board. Click a pin to edit it, or "Remove date" to unschedule it.

## Version 18 (merge)
Merges the two lines of the app into one:
- **From the AI / Amazon branch (13.1, 14.1, 14.2):** free AI titles (built-in generator, Gemini, Groq, OpenRouter, Ollama), Amazon storefront import with "Show my lists",
  white-background removal, the 10 "Flat Lay" outfit-board templates (`renderer/collage.js`, `renderer/cutout.js`), per-word mixed fonts in titles, and the new app icon.
- **From the calendar line (14 to 17):** Pinterest calendar with one calendar and CSV per site, boards lists and image URL formats, pins named after their titles,
  max 10 pins per day, no past days, day window, unified Title / Word / Domain editor, draggable domain, grid filter, templates applied to selected pins only.
- Works together: Flat Lay designs can be applied to selected pins only; pins imported from Amazon or WordPress (with cut-outs) can be added to the calendar; AI titles feed the pins that go to the calendar.
- Flat Lay designs use 5, 7 or 8 pictures: those numbers appear in the Grid menu and in the grid filter when needed.
- New icon (`build/icon.ico`, `build/icon.png`, `build/icon.svg`); the same picture is shown in the app header.
- Per-word fonts now support both the editor's "Font" choice and the mixed fonts used by the Flat Lay titles.

## Version 19
- **Select icon on the pin:** the round check icon sits on the pin itself (next to the pencil, top-left). Click it to select or unselect the pin;
  selected pins get a colored outline. The old "Select" button under the pin is gone. Templates still apply to selected pins only when some are selected.
- **AI writes the description and 5 keywords too.** "Suggest 5 pins with free AI" (and the window that opens after a WordPress import) now gives, for each of the 5 titles,
  a description (up to 500 characters, editable) and 5 Pinterest keywords shown as tags (Enter or comma adds one, the x removes one).
  Works with the built-in generator (no key) and with Gemini / Groq / OpenRouter / Ollama. If an AI answers with titles only, the missing description and keywords are filled in automatically.
  Hashtags are removed, the keyword is always checked.
- The description and keywords follow the pin: "+ Calendar" / "Add all to calendar" use them, and they go into the CSV (Description and Keywords columns).
- In the calendar's pin editor, **Keywords are tags** too, with a button "Suggest description + 5 keywords" (uses the AI service you chose, or the built-in generator).
  The default keywords of a site are tags as well.
- **Colored navigation bar** at the top with the three main buttons: Upload images (red, also accepts dropped files), WordPress post (blue), Amazon storefront (orange).
  A counter shows how many images are loaded.
- **Problems are highlighted in the calendar.**
  - Red = must be fixed: the date has passed, no title, no board, title over 100 or description over 500 characters, more than 10 pins in a day.
  - Amber = worth a look: no link, no description, no keywords, more than 30 days ahead.
  - The pin gets a red/amber outline and a "!" flag, the day gets a red/amber border with a warning count, the site tab shows "!n",
    the day window lists the problems per pin, and the pin editor shows a live "To fix" / "Ready" banner.
- **Startup loader:** a splash window with the app icon appears immediately while the app loads, and the page shows a loading screen with progress messages until
  fonts, templates and the calendar are ready (never longer than a few seconds more).


## Version 20
- **Back / Forward arrows** in the top bar (right side): "Back to last change" and "Forward". Keyboard: Ctrl+Z, Ctrl+Y or Ctrl+Shift+Z (not while you are typing in a text box).
  Everything on the pins is covered: titles, words, fonts, colors, effects, positions (dragging counts as one step), templates, grid and size, domain, added or deleted pins,
  images in the library and in cells, titles and their descriptions / keywords. The last 40 steps are kept. A new change after going back clears the "forward" steps.
  Not covered: which pins are ticked, and the Pinterest calendar (it has its own storage; a pin already added to the calendar stays there).
- **Autosave**: about one second after every change the whole session (images, titles, pins with every edit, settings) is saved on this computer
  (IndexedDB "pin-generator-session"). When you open the app again everything is restored and the arrows start from the restored state. The top bar shows "Autosaved hh:mm".
- Code lives in `renderer/session.js` (new). `index.html` only got small hooks (`PinSession.dirty()` in draw / renderTags / renderThumbs / updateCount, and the original file is kept with each loaded image).


## Version 21
- **Primary keyword fixed.** The AI titles / description / keywords no longer use the whole post title as the keyword. The number, hype words at the start (best, easy, stunning, cute ...)
  and everything after the list word (ideas, tips, recipes, nails ...) are removed, and the result is shown live in the AI window ("Primary keyword: ...").
  Example: `20 Christmas Bedroom Ideas for a Cozy, Festive Retreat` -> `Christmas Bedroom Ideas`. The prompt also tells the AI that the post title is context only.
- **Delete buttons in the calendar** (per site, two clicks to confirm): "Delete all unscheduled" (tray) and "Delete exported pins" (the pins already downloaded / saved, also frees their stored images).
  Under the image thumbnails: "Remove all images" empties the image library (pins already made keep their pictures).
- **57 new pin templates** in 6 new designs, inspired by pins that perform well, available in all 10 niches:
  - *Bars*: photos on top and bottom, one alternating black/white (or branded colour) bar per title line
  - *Round badge*: white badge with thick rings over a 2x2 collage, title in mixed fonts (number / script word / bold caps / serif "Ideas to copy")
  - *Sticker stack*: huge justified headline, every line stretched to the same width, double outline; plus two-tone versions (accent colour on the number and on "Ideas")
  - *Cloud label*: scalloped sticker label in the middle (mixed fonts)
  - *Brush*: paint-brush stroke across the photos
  - *Dashed note card*: pastel card with a dashed inner border
- **Home Finds boards** (Amazon storefront style, 9 designs in Home Decor, Fashion and Beauty): big serif header and the products laid out on a clean grid, 1 to 12 pictures, best with cut-outs.
- Templates can now mix fonts / sizes / colours per part of the title (`mix` in `templates.js`); your own per-word font and colour choices always win.

## Version 21.1
- **Title font is always yours.** The v21 templates no longer force their own mix of fonts: every new design (bars, round badge, sticker stack, cloud, brush, note card, Home Finds boards)
  uses ONE font, the one in the Font list or in the pin editor, so changing the font works on every template. Sizes (big number), capitals and accent colours are still part of the design.
- **Cleaner designs:** the round badge and cloud label fit their text more tightly, the sticker stack scales its outline with each line (small lines no longer get clogged),
  two-tone stacks colour only the number and the word "Ideas", Home Finds headers are bigger.
- **AI titles start with the number.** If the post title starts with a number N, all 5 titles start with a number: N >= 10 gives one title with N and the others with "+M" where M is between 10 and N
  (20 -> `20`, `+15`, `+10`, `+18`, `+12`). If N < 10 every title keeps N (a "+" number is never below 10). Works with the built-in generator and with Gemini / Groq / OpenRouter / Ollama
  (the numbers are enforced after the AI answers). The AI window shows the rule live under the keyword.

## Version 22
- **Board lists built in.** The Pinterest boards of sugarflavors.com (18), polishandplush.com (4) and decorescape.com (28) are added to each site's board list the first time v22 starts
  (nothing is overwritten; boards you add or delete later stay as you left them). Pick them in the pin editor, or choose a default board per site.
- **Remove backgrounds** (was "white backgrounds"): "Remove backgrounds from all images" now works on any plain single-colour backdrop (white, beige, grey, a coloured wall ...), not only white.
  The backdrop colour is read from the picture's border. Pictures whose background is not one plain colour (a room, a landscape) are left as they are and counted in the message.
- **Per-image button:** every thumbnail has a scissors button (bottom-left) that removes the background of that image only, with a stronger setting when the first try fails.
  Cut images show a checkerboard and a restore arrow that brings the original back. (The Amazon import still cuts white backgrounds only.)
- **AI titles number rule:** if the post title starts with N, one title keeps N and the others start with +M where 10 <= M < N (20 -> `20`, `+17`, `+10`, `+14`, `+12`).
  If N is 10 or less every title keeps N.
- **Lighter and faster:**
  - template previews are drawn only when they scroll into view (one at a time) and are cached, instead of drawing all ~330 at once on every grid / category / ratio change;
  - "redraw all pins" now works a few pins per frame, so sliders, colors and fonts no longer freeze the window; saving or adding to the calendar finishes any pending redraw first;
  - font-loading events are debounced (they used to redraw every pin once per loaded font at start-up);
  - the pin editor redraws the small card behind it only after a short pause, not twice on every keystroke;
  - image thumbnails are real small pictures (160 px) instead of full-size originals scaled by the browser;
  - background removal is much faster (edge softening no longer scans a 25-pixel window per pixel);
  - calendar: the month grid and the CSV / image export no longer re-sort all pins for every cell or row.

## Version 23
- **Titles are edited in place.** In the "Titles / keywords" box, click a tag and type: the tag stays where it is (it no longer jumps to the end of the text field).
  Enter or a click outside saves, Esc cancels, an empty tag is deleted. The description and keywords of the title follow the new text.
- **Calendar: one pin per day.** "Pins per day" is gone. Auto-schedule puts 1 pin per day, one pin every N days: the "Times" field became a list "Days between pins" (1 day to 7 days = 1 week, default 3 days) plus one "Publish time".
- **Same day = 2 hours apart.** Two pins of the same day can never have the same time; the minimum gap is 2 hours (dragging a pin onto a day picks the nearest free time, the editor refuses a time that is too close, and a pin that is too close is flagged red).
- **Background removal rebuilt** (`renderer/cutout.js`): the backdrop is learned from the border as up to 4 colours; the fill follows smooth gradients and soft shadows but stops at real edges;
  JPEG noise is ignored; edges are cleaned (halo removal + proper matte with colour de-contamination); dust and specks are removed; products that touch the image border are handled;
  three automatic passes (normal, stronger, stronger with shadows). "Remove backgrounds from all images" now uses the same passes as the scissors button.

## Version 24
- **1PG = one pin per grid.** New checkbox "1PG: one pin per grid" under "Size and image grid". Click "Generate pins" and you get **7 pins, one for each grid**: the first has 1 photo, then 2, 3, 4, 6, 9, and the last one 12 photos.
- Each pin gets **a random template made for its own grid** (it follows the niche you picked in the template filter, or all niches), and **its own title, description and 5 keywords**.
- Images are taken in turn from your library (37 pictures in total for the 7 pins) and reused when there are not enough.
- Titles: yours are used first; if there are fewer than 7, the missing ones are made from the post title (or your first title) with the built-in generator, keyword kept and the number rule respected.
  Descriptions and keywords that the AI window already made are kept; the missing ones are made automatically.
- The AI window has a **number of pins** field (1 to 30); it is set to 7 when 1PG is ticked. For more than 10 pins the AI writes 10 and the built-in generator completes the rest.
- Pins still go to the calendar with their own description and keywords, and the 1PG choice is saved with the session (autosave / undo).

## Version 24.2
- **More good templates**, inspired by food pins that perform well: 2 new layouts, available in all 10 niches (Food & Recipes has 14 of them), and automatically offered for every grid (1 to 12 photos).
  - *Band*: photos with a clean cream / white text band (in the middle between two photo groups, as a header, or as a footer): big coloured headline + a smaller second line.
  - *Label bar*: photos with a dark label bar (bottom or top): white headline + a smaller coloured second line.
  - The headline is your title up to the list word (Recipes, Ideas, ...); the rest becomes the smaller second line. Every word stays editable.
- **Calendar: no same URL twice in a day.** A day can never hold two pins with the same link (or the same hand-typed image URL): dragging a pin onto such a day is refused, the pin editor refuses it,
  and an existing duplicate is flagged red ("same link as another pin that day") and listed in the export warnings.
- **1PG moved** next to the "Generate pins" button (a pill checkbox with a live line below it).

## Version 24.3
- **80 more templates** (8 per niche, all 10 niches) in 4 new layouts plus a new look of the band layout:
  - *Side panel*: photos on one side, a coloured (or light, dashed-frame) text panel on the other with the title stacked.
  - *Fade*: photos with a soft white fade at the top, or a dark fade at the bottom, and the title on it.
  - *Notebook page*: a ruled notebook page (margin line, punched holes, tape) over the photos.
  - *Frame*: a clean framed photo with the title on the white margin, at the bottom (caption) or at the top (header).
  - *Gradient band*: the text band across the photos is a two-colour gradient.
- All of them use the two-tone headline (headline + smaller second line) and are re-gridded automatically for every photo count (1 to 12).

## Version 24.4
- **80 more templates** (8 per niche), inspired by home-decor / craft boards and nail boards:
  - *Number header* (3 per niche): a coloured gradient header block with a decorative edge (zigzag, dotted, scallop); the leading number is drawn **huge in an accent colour**, the title in white, a smaller second line, and a bright stripe with the domain at the bottom.
  - *Number sticker* (2 per niche): a white rounded sticker with a thick coloured outline over a dense collage (9 or 6 photos); the leading number becomes a round badge on its corner (click it to edit).
  - *Night frame* / *Deep frame* (2 per niche): a dark background, a framed collage and a gold / bright title on top, bright stripe at the bottom.
  - *Dark overlay number* (1 per niche): a photo with a dark fade, a huge coloured number and a white title.
- Like all the two-tone designs, the title up to the list word is the headline and the rest is the smaller second line; every word stays editable. Designs are re-gridded automatically for 1 to 12 photos.

## Version 24.5
- **Background removal rebuilt again** (`renderer/cutout.js`), tested on a set of generated product photos:
  - *Plain backdrops*: the tolerance now follows how much the backdrop really varies (a clean white studio shot is strict, so a cream or light grey product is no longer eaten); **soft shadows are removed** (they are taken for backdrop only when they are the backdrop colour made darker, and only if that leaves the product intact);
    gradients and vignettes are followed; a proper matte on the edge pixels (no white halo).
  - *Busy backdrops* (wood table, wall, cloth...): a new **smart engine** (GrabCut-style: colour models of the backdrop and the product refined with a graph cut, then snapped to the real edges with a guided filter). It is used automatically when the backdrop is not plain, from the scissors button on one image.
  - "Remove backgrounds from all images" uses only the plain-backdrop engine (so a lifestyle photo is never mangled); the scissors button on one image uses both.
- **Automatic board for every pin**: when a pin is added to the calendar, the board of its site that fits best is chosen (words of the title, keywords and description against the words of each board name, with related words: cake / dessert / sweet, bedroom / bed, nails / manicure...; among equally good boards the one with the fewest pins is taken, so pins are spread).
  The pin editor has a "Best board" button; "This site" has a switch (on by default) and a button "Re-pick the best board for all pins of <site>". The site's default board is used when nothing matches. Needs the site's boards list (already built in for your three sites).
- **Removed the "Dotted Header" template** (its header was drawn as a diagonal triangle that hid the title). Header blocks without an edge are now a plain rectangle.
- **80 more templates** (8 per niche): wave / torn-paper / slant / flat-big number headers, a new *Round photo* layout (the photos inside a big circle with a ring, title above or below), a bottom sticker and a rounded centre sticker.

## Version 25
- **Pins leave "Your pins" once they are used.** After "Add all to calendar", "Save all to folder" (when the folder was chosen), the "+ Calendar" button of a pin, or **dragging a pin onto the calendar**, those pins are removed from the "Your pins" list.
  (Ctrl+Z brings them back; a pin already in the calendar is never added twice.)
- **Drag a pin to the calendar**: drag any pin of "Your pins" onto a day of the calendar (it is added to the calendar of its site and scheduled on that day, with the usual rules: not in the past, 2 hours between pins, no same link twice in a day) or onto the "Unscheduled pins" tray.
- **Time picker with every hour**: the pin editor's "Time" and the "Publish time" of auto-schedule now use an hour list (00 to 23 with AM / PM) and a minutes list, instead of the small system time box.
- **1PG never picks Flat Lay** (outfit boards) or Home Finds product boards: they need cut-out pictures. Only normal photo designs are used.
- **80 more templates** (8 per niche) in 3 new layouts: *Bookend bars* (headline bar on top, second line bar at the bottom), *Magazine masthead* (rules, spaced capitals) in a light and a dark version, *Film strip* (film borders with sprocket holes), plus a bright side panel, a bottom dark fade and a bright notebook page.

## Version 26
- **Moments templates**: a new category "Moments" with 12 holidays and seasons: Christmas, Easter, Father's Day, Halloween, Independence Day, Memorial Day, Mother's Day, New Year's Eve, St Patrick's Day, Summer, Thanksgiving and Valentine's Day (no Hanukkah).
  Each moment has 15 designs (2 or 3 for every photo count from 1 to 12) with its own colours, font and a soft motif pattern drawn on the coloured parts: snowflakes, eggs, plaid, bats, stars, flowers, confetti, clovers, sun, leaves, hearts.
  Choose "Moments" in the template filters, then a moment (a second row of buttons appears). With 1PG and the category "Moments" (+ a moment), every pin gets a random design of that moment; holiday designs are never picked when another category is chosen.
- **Time = an hour calendar**, not a list: click the time field and a grid shows all 24 hours (Night / Morning / Afternoon / Evening rows, with AM / PM), then the minutes. In the pin editor, times that are taken (2 hours between pins on that day) or already past are crossed out.

## Version 27
- **Fixed: a missing photo in some designs.** With an odd number of photos in one group (for example "Postcard Band" with 9 photos: 5 above the band + 4 below) the last cell of a row stayed empty (white).
  Now every row shares the photos evenly (5 = 3 + 2, the last row stretches to the full width), in all designs and in the plain layouts.
- **New board for DecorEscape**: "Handmade Christmas Gift & Craft Ideas" is added to the boards list of decorescape.com (once, also for lists that already exist; you can delete it from the list if you do not want it).
- **WordPress import empties the titles too.** When "Replace current images and titles" is ticked (default), importing a post replaces the images AND clears the old titles (with their descriptions and keywords) before the new post title / AI titles are added.
- **80 more templates** (8 per niche) in 3 new layouts: *Bottom sheet* / *Top sheet* / *Round sheet* (a rounded white or coloured sheet sliding over the photos, with a handle), *Floating tiles* (rounded photo tiles with shadows on a solid, pastel or gradient background) and *Chalkboard* (chalk dust, dashed chalk line, wood frame, hand-lettered title), plus a *Neon night* version (dark background, glowing title).

## Version 28
- **New category "Sticker"** (inspired by boards with huge black sticker-style headlines): a black (or navy / red / white) headline with a thick white, yellow, pink, mint or orange outline and a thin dark outer edge, over dense photo collages.
  - *Stack* (8 colour versions): every line justified to the same width.
  - *Sticker tail* (5 versions): big capitals, then the last group (for example "Ideas") smaller in title case; the number can be coloured (pink / blue "number pop"); headline on top, centre or bottom.
  - *Labels* (4 versions): one solid label box per line (white, yellow, black, pink).
  - They exist for every photo count (1 to 12). They use a heavy font by default (Anton / Archivo Black); you can change it in the Font list or in the pin editor.
- **Moments**: every holiday / season also gets a *Bold Sticker* (9 photos) and a *Sticker Tail* (4 photos) design, with the outline in the moment's accent colour.



## Version 29
Six new looks, inspired by the pins you sent (11 designs per niche = 110, plus 12 in the Sticker category; all are re-gridded automatically for 1 to 12 photos):
- **Number band**: a colour band across a photo grid with the number huge on the left and a hierarchy on the right (small first word, big accent word, medium line, dashed line, small last group), domain footer.
- **Paint blob**: a white, rough-edged paint blob over a 9 or 12 photo collage with the title, tick marks and a heart ornament (heavy or serif version).
- **Cream panel** / **Double line panel**: a square cream panel with a thin inner border (or two) over a 12 or 9 photo collage, spaced thin serif capitals.
- **Editorial script** / **Editorial light**: a veiled photo with an editorial mix: huge thin number, serif capitals, small spaced words (of, a, the, for...), the words in between in a flowing script. Fonts: a serif and a script chosen per niche (you can still change any word's font in the pin editor).
- **Number stamp**: a giant outlined number over a translucent white panel with heavy condensed capitals (2 versions in Sticker, 1 per niche).
- **Spot serif** / **Spot frame**: two more of the dark-veil, thin-frame, accent-bars designs per niche, with serif capitals.
- **Sticker category**: 4 display-serif stacks in two colours with a thick white outline (red / black, green / black, navy / red, brown / black) and 6 *bars* designs (black / white, heavy, yellow, navy, red, green) where the number stays next to the first word on the big first bar.


## Version 30
- **Sharper saved pins.** Every pin is now rendered again at save time instead of copying the small preview: default **2000 px wide** (2000 x 3556 for 9:16, 2000 x 3000 for 2:3), JPEG quality 95 %. New menu "Save quality" (Standard 1000 px, High 1500, Ultra 2000, Max 3000) under "Size and image grid". It applies to Save..., Save all to folder, the calendar and the CSV export images. Photos and previews also use high-quality image smoothing now.
- **New category "Simple"** (also inside the niches and Moments): 200 clean designs in 5 looks, inspired by pins that perform well. All are re-gridded for 1 to 12 photos:
  - *Cozy Script*: script + heavy letters with a thick cream outline over a 9-photo collage (fall bedroom pin)
  - *Caps Line*: white condensed capitals, one accent-colour line, small subtitle, soft shadow (mid-century pin)
  - *Photo Band*: photos above and below a white band, black heavy capitals, round number badge, domain on a colour tab (Dollar Tree pin)
  - *Serif Glow*: white serif headline with a dark glow, first line smaller (Christmas tree pin)
  - *Round Sticker*: heavy rounded letters with a cream outline; text in (brackets) becomes a small last line (tiny kitchen pin)
  - 14 designs for each of the 10 niches and 5 for each of the 12 moments. Code: `renderer/templates30.js` (new).
- Templates can now set the domain width, a domain tab and a soft domain shadow. 4 new fonts (Chango, Oleo Script, Bowlby One, League Gothic): run `npm run fonts` once.

## Version 31
- **210 more simple designs** in the category "Simple" (and inside the niches / Moments), 5 new looks. 15 designs for each of the 10 niches (grids 1 to 12) and 5 for each of the 12 moments. Code: `renderer/templates31.js` (new, uses the helpers of `templates30.js`).
  - *Left Bar*: lower-third title, left aligned, accent bar, number and list word in the accent colour, on a dark fade
  - *Script Caps*: small script words over heavy white capitals on a soft dark band, accent rule
  - *Number Pill*: a white rounded card at the bottom with dark heavy capitals; the number sits on a colour tile (click it to edit)
  - *Highlighter*: every title line on a slightly slanted highlighter stripe, two alternating colours
  - *Burst Number*: white capitals with a dark outline; the number sits in a starburst at the top left

## Version 32
- **Paint blob** (white shape): now hugs the title. The outline is a smooth rounded shape instead of a random jagged one, it is sized from the real text (not up to 84 % of the pin height), and the title is fitted into a smaller area so the photos stay visible.
- **Spot** designs (dark veil + frame + accent bars): the veil is much lighter (default 32 %, was 50-60 %); a little extra shade sits only behind the text, and the title gets a soft shadow so it stays readable.
- **Number band** (green band with "+15 EASY ..."): "+15" is now recognised as the big number, and **every word keeps the size and colour you set in the editor** (before, the design forced its own sizes, so words like the number could not be made bigger). The same fix is applied to the Editorial and Number stamp designs.
- **Number badges** (numbers in circles, tiles, bursts, stickers): the size slider now works on them too, and "+15" style numbers are accepted as badge numbers.

## Version 33
- **No more "Duplicate Pin link" errors from Pinterest.** Pinterest's bulk upload rejects a CSV where the same Link is used on more than one pin (it happens when several pins come from the same blog post).
  The CSV now keeps the link of the first pin and gives the repeats `?pin=2`, `?pin=3` ... (`&pin=2` if the link already has a `?`). The blog post that opens is exactly the same; nothing changes in WordPress.
  The check runs over the whole export, so it also works when the CSV is split into several files of 200 pins.
- The calendar's export line tells you how many repeated links will be adjusted.
- Remember: use Pinterest > Create > Bulk create Pins (image pins), and make sure the images exist at the Media URL addresses before uploading.
- The app icon files (`build/icon.ico`, `build/icon.png`) are included.

## Version 34
- **Drag fix.** Dragging an image from the sidebar onto a pin cell no longer turns the picture / pin blue (it was the browser text-selection highlight; selection is now disabled on thumbnails and pins and cleared during drag and drop).
- **Many more titles.** About 20 title structures x adjectives x endings (extra words per niche). No repeated adjective or ending inside a batch, and the last 80 titles are remembered so the next batch is different. The number rule is unchanged. The AI prompt asks for different structures every time and lists the recent titles to avoid.
- **Descriptions in 3 sentences**, like: "These 14 cute basement bedroom ideas prove you can create a welcoming space without a big spend. From cozy bedding to simple decor swaps, each idea makes visitors feel at home. Great for anyone turning a basement into a guest room." The built-in generator and the AI services follow this model. Keywords are more varied too.
- Code: `renderer/v34.js` (new, loaded last in `index.html`).
- **v34.1: blurry picture after a drag fixed.** When a thumbnail from the library was dropped on a pin, the app used the dragged file (the 160 px thumbnail) instead of the real full-size image. The library image is now always used, so the replaced photo has the same quality as the original ones.

## Version 34.2
- **Titles: the keyword + at most two words after it.** Extra wording now goes before the keyword (number, adjective). Examples: `20 Must Try Vintage Entryway Furniture Pieces`, `+13 Timeless Vintage Entryway Furniture Pieces To Save`. If an AI service writes a longer ending, it is cut after two words. A post title like "20 Vintage Entryway Furniture Pieces to Add Charm" now gives the keyword "Vintage Entryway Furniture Pieces".
- **Keywords: short, simple and popular** (2 to 3 words) instead of the full phrase with "cute / best / to try / 2026". For "vintage entryway furniture": `vintage entryway`, `entryway furniture`, `vintage furniture`, `entryway decor`... Multi-word terms stay together (one pot, living room, dollar tree ...). The AI prompt asks for the same style.
- **Descriptions in SEO / meta-description style** (2 sentences, about 150 to 230 characters): the exact keyword and the number near the start with a clear benefit, then two of the pin's own keywords and a soft call to action. Example: "Discover 19 vintage entryway furniture pieces that make a lasting first impression. Get vintage entryway and furniture inspiration, plus styling tips you can save and try today."

## Version 35 (UX / UI)
New files: `renderer/v35.js` and `renderer/v35.css` (loaded last in `index.html`). Nothing was removed from the existing screens.
- **Sidebar that works with the pins.** The left panel scrolls on its own (the pins stay in view while you change fonts, effects or templates), a **jump bar** (Images, Titles, Size, Templates, Position, Font, Effect, Color, Domain) takes you to a section, and every section can be **collapsed** (click its title; "Collapse all / Expand all"). Your choice is remembered.
- **"Generate pins" is always visible** at the bottom of the sidebar (with the 1PG option and its info line). **Ctrl+Enter** generates from anywhere. After generating, the page scrolls to the pins if they are out of view.
- **Steps in the top bar:** Images > Titles > Pins > Calendar, with counts, a check mark when a step is done and a highlight on what to do next. Click a step to go there (the Pins step generates).
- **Toast messages.** Messages ("Saved to...", "Added to the calendar...", errors) pop up at the bottom of the window instead of staying hidden at the bottom of the sidebar; the calendar status line is shown the same way. Click a toast to close it.
- **Pins area:** a **Size slider** for the previews (remembered), hover effects, a clearer empty state with the three steps and a Generate button, bigger thumbnails.
- **Templates:** a **search box** (by name, for example sticker, band, round) on top of the ~1400 designs, with the number of matches.
- **Light / dark switch** (moon / sun button, remembered; the app still follows your system by default).
- Polish: focus rings, nicer scrollbars, smoother buttons and dialogs (animations are off if your system asks for reduced motion), a more compact top bar.

## Version 37 (titles from your master list + adjust photos in the grid)
New file: `renderer/v37.js` (loaded last in `index.html`). `session.js` was updated too (the adjustments are part of undo / autosave).
- **Titles follow your list of 500 titles.** The built-in generator now writes `[number or +number] + adjective + your keyword + a two-word ending`, like
  `15 Cozy Living Rooms You'll Love`, `+20 Modern Kitchens to Copy`, `Creamy Garlic Pasta You'll Love` (food titles have no number and no "Ideas").
  - Adjectives and endings (You'll Love, to Copy, Worth Saving, Done Right, Made Easy, Made Simple, to Try, Worth Trying, to Steal, You'll Adore ...) come from the list, per niche:
    home, DIY, food, nails & beauty, fashion, travel, fitness, wedding, parenting, gardening (parenting and gardening are new niches).
  - The keyword stays exact, at most two words follow it, the number rule (N, +M with M between 10 and N) is unchanged, no adjective or ending repeats inside a batch, and recent titles are avoided.
  - The AI services (Gemini / Groq / OpenRouter / Ollama) get the same pattern and 10 real examples of the niche in the prompt.
- **Adjust a photo inside its grid cell.** Every pin has a crop icon (next to the pencil and the check). It opens a window with the pin:
  click a photo, drag it to move it inside its cell, zoom with the slider, the mouse wheel or +/-, arrow keys nudge it.
  "Center this photo", "Reset this photo", "Reset all photos". Works in every design that uses photo cells, in saved pins (any quality), the calendar and the CSV export,
  and with undo / autosave. A photo replaced by drag and drop starts centered; changing the grid forgets the adjustments. Outfit boards and Home Finds (cut-outs) have no cells to adjust.

## Version 38 (templates built for impressions and clicks)
New file: `renderer/v38.js` (loaded last). Small hooks were added to `index.html`. Based on what the best pins have in common (big, high-contrast headline, few words, dense photos, number badge).
- **Short headline on the image (OFF by default, titles stay as in v37).** When switched on, the image shows a short hook (`+14 Gorgeous Christmas Bedroom Ideas`), while the long SEO title (`... That Will Make You Say Wow`) stays the Pinterest title, file name and CSV title.
  Shorter text means bigger letters in every template. Switch it off under Titles ("Short headline on the image"); it applies to new pins and to "Reset all" in the editor.
- **Keyword highlight (option under Titles, on by default, with a color picker).** In designs with light text over photos (collage, number badge, fade, stack, headers, side panel) the keyword of the title (its last up to 3 words, found in the full title, e.g. "Living Room Ideas") is drawn in the highlight color (yellow by default). Switch it off or change the color under Titles.
- **Feed readability.** Every pin shows a score (green 75+, amber 60-74, red under 60) based on the real headline size at 180 px wide, tiny text and word count; hover for the reasons.
  **Feed preview** (button above the pins) shows all pins at feed size, with a size slider, **Select weak pins** and **Auto-fix weak pins** (restyles weak pins with proven designs of the same grid until they score 60+).
- **Winners and proven designs.** New template category **Winners** (sticker stacks, number badges, cloud labels, label boxes, bookend bars, number headers, number bands, sticker collages) is the default.
  **Proven designs only** (under Pin templates, on by default) hides thin-text / low-contrast layouts: editorial, panels, masthead, chalkboard, film strip, notebook, floating tiles, round photo, scrapbook, arch, blob, number stamp, frames, oval, washi tape lines, round badge, spotlight. It also applies to 1PG. Untick it to see everything again.
- **Design log.** Each pin added to the calendar remembers its design. In the calendar, **Download design log** saves a CSV (title, link, board, date, template, layout, category, photos, font, size, headline, feed score and empty Impressions / Saves / Outbound clicks columns).
  Fill the last three columns from Pinterest analytics after a few weeks and sort by template to see which designs really win. (The Pinterest upload CSV is unchanged.)

## Version 39 (more Winner templates)
New file: `renderer/v39.js` (loaded before `v38.js`). About 550 new designs, all in the category **Winners** (and in their niche / moment):
- **Marker Bars** (new layout): every title line on its own solid bar; the number and the keyword group ("Decor Ideas") get their own accent bar. Versions: accent / dark, light bars, inverted, and **Left Tags** (bars sliding in from the left edge, left-aligned text, dark fade at the bottom).
- **Plank Stack** (new layout): a dark or light plate over the photos with a huge justified headline (every line the same width), number and keyword in the accent colour; double outline.
- Per niche: 7 grids for Marker Bars, plus Light / Invert / Left Tags / Plank variants (3 to 6 photo counts each). Each of the 12 moments gets Marker Bars and Plank Stack for 4 and 9 photos.
- The winner layouts that already existed (cloud label, label boxes, justified stack, bookend bars, sticker collage) are now available for every photo count (1, 2, 3, 4, 6, 9, 12) in every niche.
- Like all designs they use ONE font (the Font list / pin editor), your short headline, and every word stays editable.

## Version 40 (clear typography and colors on every screen)
New file: `renderer/v40.js` (loaded last). A pin is an image, so "every screen" means the text must stay readable when Pinterest shows it small (phone feed about 165 px wide, tablet 200, PC 236). Titles are unchanged (full title on the image, as in v37).
- **Auto clarity.** Each pin is drawn once without text and the real colors behind every word and behind the domain are measured (WCAG contrast, 3:1 for big bold text).
  A hard-to-read word gets an outline in the opposite color; when most of the title sits on a busy / same-color photo a soft shade goes behind the whole title; a domain that is hard to read gets a better color and a shadow.
  Your own choices win: words that already have an outline or a highlight are left alone, and a domain color you picked stays. The check runs again after every change and before saving (full resolution), so nothing stale is stored in the pin.
- **Auto-enlarge small text.** If the headline would be smaller than about 14 px in a phone feed (17 px for script / handwriting fonts, 15 px for light serifs) it is enlarged up to +35%, only when the result still fits inside the pin.
- **Photo pop.** A slight boost of saturation and contrast on the photos (also in the template previews).
- All three are checkboxes under Titles (on by default).
- The feed readability score of v38 is now measured at phone size (165 px), and the Feed preview has **Phone / Tablet / PC** buttons.

