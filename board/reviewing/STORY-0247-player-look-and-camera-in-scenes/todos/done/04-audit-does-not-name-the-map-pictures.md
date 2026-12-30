# Todo: the audit does not record what change_bg_char does differently

`board/campaign/engine-audit.yaml` has no entry for `change_bg`, `change_bg_char`, `change_bg_monster`, `camera_position`, `screen_transition`, `wait` or the condition `char_sprite`, so the inventory calls them "unverified". This story covers them all.

- `change_bg_char`: `differs`. 153 of 431 characters have no battle picture and show their map picture at twice its size. Only the journal says so. The campaign uses the action for the CEO only: once in `spyder_bedroom.yaml`, twice in `spyder_omnichannel4.tmx`.
- `change_bg`: from our code, an `R:G:B` background becomes black and we do not know the `item` category. The campaign uses neither.
- `camera_position`: after todo 02.
- `set_bubble`: add B5 if it stays.
