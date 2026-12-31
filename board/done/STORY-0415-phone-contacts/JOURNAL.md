# STORY-0415: journal

## 2026-12-31: built

Dante's warning in Timber Town gives CONTACTS APP, and the app shows Mom and Dante. Baseline: `baseline/ui/phone-contacts`, new.

- `contacts.ts` has the contacts and the rule for the strength, `ContactsPage` the page. The frame around a name was the bank's; it is in `PcScreen` now.
- `add_contacts` leaves a contact that is there as it is, as upstream.
- **Played beside upstream's pictures**: the page, both calls, the text, going back, the page without contacts, and strength 0.
- **The strength** changes only when the app opens, and one loss needs 25,500 steps in between for Dante and 50,500 for Mom. It never falls
  below 0. After 100,000,000 steps the page says "Strength: 0/100", and a call says the same as always.

### Dante's warning

- The controls are locked until the last page, and `timberdantewarn` is set before they are free again. So the door never cuts the scene off, and nobody gets
  the app twice by leaving or saving while Dante walks back.
- **With held arrows into the door**, walking and running, hangs of 0 and 300 ms: from (29,24), (29,25), (29,26), (28,23), and from (30,24) round the corner.
  Dante spoke each time, and app and contacts came once. (30,23) is the sign.
- With UP held and ENTER mashed: both texts, then the door. A second visit says nothing.

### Saves

- Saves have a new field, `contacts`. A save without it has none.
- An older version ignores the field, plays on, and drops it when it saves. The app stays in the bag and Dante doesn't come again. So a save with
  the app and without the field gets Mom (100) and Dante (80) again. Played: here, `main` b12fef96, and here again. `main` shows the phone without the app.

### Deliberate differences

- The lock in Dante's scene, and the variable before Dante walks back.
- On the page left and right do nothing, as upstream.

## 2026-12-31: reviewed

PASS, see QA.md.
