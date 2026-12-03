# Research notes: Haldi of Aawaiz

Research for authenticity and fresh direction only. No code, art or text was copied from any source.
About 11 searches and fetches, December 2026. I could only read titles, descriptions and page text for videos and listings; I did not watch any.

## What I looked at

- Web searches: "muslim haldi invitation", "mayun invitation / ubtan e-invite", "manjha ceremony invitation", "mughal jaali pattern geometry", "jharokha window / cusped arch types", "Abu Dawud 2130", plus licensing searches for vocals-only nasheeds.
- Two live Mayun invitations, screenshotted at 390 px with Playwright to see what such invites include:
  - https://ummuig25-netizen.github.io/maryam-mayun-invitation/ (green envelope with a gold wax seal; text such as "Royal Wedding Invitation" and "Tap the golden seal")
  - https://hamna-ansari.github.io/Nikkah--Mayun-Invitation/ (watercolour arch double doors with a glossy "H & A" medallion, then a countdown, programme, location and contacts)
- Jaali and geometry: Met Museum educator notes on a Mughal screen (eight-pointed stars inside octagons), Brian Wichmann's tiling notes from MIT (the 8-pointed *khatam* star has 16 equal sides and 90° tips), Aramco World "Art of Islamic Patterns: Mughal Jaali" (built with compass and straightedge from a repeating module), Wikipedia on the jharokha and the cusped/multifoil arch.
- The dua: sunnah.com refused automated access (HTTP 403), so I checked the text on amrayn.com/abudawood:2130 and en.tohed.com/hadith/abu-dawud/2130. Both give the same Arabic and both grade it Sahih (al-Albani).

## Takeaways

1. **What they're called.** Manjha, Mayun, Ubtan and Haldi are all names for the same turmeric ritual. "Rasm-e-Haldi" or "Rasm-e-Ubtan" fits an Urdu-speaking North Indian Muslim family and avoids Hindu ritual vocabulary. Name the ritual (ubtan) in the programme so guests know what to expect.
2. **Timing and tone.** It is held one or two days before the Nikkah and is the most playful event of the wedding. The invite can be warm and lighter than the Nikkah card while staying dignified. Lead with the groom, mention the bride once and softly.
3. **What guests need.** Every invite I studied answers the same questions: whose event, hosted by whom, date and time, venue with a map, programme, dress colours, and who to call. Contacts as tap-to-call links are a real convenience. Both reference pages had them.
4. **Dress code is the reason this event has a colour.** Yellow, marigold and green clothes are the tradition, so a dress-code section is not filler. Showing real-looking fabric swatches beats a row of flat circles.
5. **Opening rituals are expected, but the metaphor is usually generic.** Both reference pages open with "tap the seal" (an envelope or doors). The tap-to-open moment works because it unlocks audio and gives a sense of arrival. What's generic is the envelope itself. A jharokha whose jaali shutters open into sunlight ties the gesture to the architecture and to the haldi (light, gold, warmth).
6. **The khatam is the right base pattern.** The 8-point star of two overlapping squares, with a 90° tip, tiles on a square grid, and the left-over spaces form crosses. It is authentically Mughal (Sikandra, Fatehpur Sikri, Humayun's Tomb screens), can be generated precisely in code, and casts a beautiful star pattern of light.
7. **Jaali is about light, not ornament.** Mughal screens were made to filter harsh sun into soft dappled light and to give privacy. Using the screen's *shadow pattern* (light on the floor) as the recurring motif is more original than drawing more lattice.
8. **Arch vocabulary.** The cusped/multifoil arch is the most recognisably Mughal. The pointed arch is the quiet workhorse, and the ogee works well as an accent. Jharokhas end in small chhatri domes, so a dome and two finials can crown the opening frame without clutter.
9. **The dua (verified).** Sunan Abi Dawud 2130, Book of Marriage (Kitab al-Nikah), chapter "What is said to the one who marries", narrated by Abu Hurayrah, graded Sahih by al-Albani. Text: بَارَكَ اللَّهُ لَكَ وَبَارَكَ عَلَيْكَ وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ. لَكَ and عَلَيْكَ are singular, so it is said *to the groom*, which fits a groom-side invite exactly. The dual بَيْنَكُمَا ("the two of you") includes the bride.
10. **Bismillah rendering.** The ﷽ ligature (U+FDFD) depends on the font. Amiri has the glyph, but I set the Bismillah as full text in self-hosted Amiri so it reads identically on Android and iOS and degrades gracefully if the font fails.
11. **Music.** The vocals-only nasheeds people use (Maher Zain "vocals only" etc.) are commercial, all-rights-reserved releases. I found no vocals-only nasheed with a clear licence for website use (CC0/CC BY or a stated web licence) within the research budget. The player is built and waits for `media/nasheed.mp3`.
12. **Mobile is the primary surface.** These invites are opened from WhatsApp on phones. That means a small first payload, a one-thumb paint interaction, large tap targets, and a WhatsApp share message with the link.
13. **Restraint signals luxury.** The cheaper-looking references fill every inch: watercolour florals behind every block, glows on every element, gold on every word. Luxury stationery uses one metallic colour sparingly, lots of ivory, strict type and one ornament per page.

## Clichés that make invites look cheap (avoid)

- An envelope with a glossy wax seal and a drop shadow; a "Royal Wedding Invitation" eyebrow.
- Emoji as decoration (crowns, sparkles, rings, music notes) and pill buttons labelled "Petals".
- Washed-out watercolour or AI-generated florals and peacocks behind text, which lower contrast and read as clip-art.
- Gold gradient on body text, low-contrast pale-on-ivory copy, script fonts used for everything.
- Bevelled, glossy 3D buttons and medallions with heavy inner shadows.
- Endless confetti or petal storms, autoplaying music, bouncing animations, text typing out letter by letter.
- Scratch cards with a grey "scratch here" coating. (Here the coating is the turmeric itself.)
- Stock photos of hands covered in turmeric, haldi thali clip-art, Hindu ritual symbols (kalash, toran, mandap) on a Muslim invite.
- A centred-everything layout with the same card repeated nine times; no rhythm or pacing between sections.
- Hard-coded "00 days" countdowns that break after the date; missing Maps links; numbers that can't be tapped.

## Sources

- https://www.metmuseum.org/learn/educators/curriculum-resources/art-of-the-islamic-world/unit-three/featured-works-of-art/image-15
- https://tilingsearch.mit.edu/intro.pdf
- https://www.aramcoworld.com/articles/2022/art-of-islamic-patterns-mughal-jaali
- https://en.wikipedia.org/wiki/Jharokha
- https://wikipedia.com/wiki/Cusped_arch
- https://amrayn.com/abudawood:2130
- https://en.tohed.com/hadith/abu-dawud/2130
- https://www.urbancompany.com/blog/wedding-invite-wordings-guide-what-to-say-on-reception-sangeet-other-cards
- https://weddingz.in/blog/muslim-wedding-rituals-and-traditions-to-expect-at-an-islamic-wedding/
- https://www.zola.com/expert-advice/the-traditional-muslim-wedding-invitation
- The two Mayun pages listed above.

## Round 2: what the best wedding sites do (after feedback: "too basic, too long")

Looked at Awwwards wedding entries (Married.gr, Michelle & Tonye, Colin & Dewi), Framer's luxury wedding templates (Velvet Promise, Champagne) and roundups of premium Indian e-invites. Observations, used for direction only:

1. **The first screen is a poster, not a column.** A rich textured field (velvet, marble), cinematic light and layered objects with real shadows. Names set very large. Nothing sparse.
2. **Depth comes from overlap.** Objects cross the card edges (ribbon, frame, rings), so the card feels physically placed. Here: marigold strands hang over the arch's shoulders and a brass haldi bowl sits on the card's foot.
3. **Fewer sections, each complete.** The strongest sites have a cover, a details screen and a closing screen, not nine pages.
4. **The opening leads straight into the cover.** The reveal is a door or envelope that opens onto the first screen itself, not onto a separate page.
5. **Scratch-to-reveal is popular, and works when the cover material is the luxury (gold foil).** A grey coating feels cheap.

Changes: the page is now three sections (invitation poster, gold-leaf scratch + countdown, dusk closing). The opening is carved palace doors that open onto the poster.
