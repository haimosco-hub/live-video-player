# Samsung TV (Tizen) wrapper for Live Video Player, UNTESTED

This folder is a Tizen web app project that opens the site full screen. It is not signed, so it cannot be installed as is.
Needs: Tizen Studio with the Samsung TV Extension, a Samsung account, and a Samsung certificate profile made for your TV's DUID.
Steps: TV Apps panel, press 12345, Developer mode ON, enter your PC's IP, reboot TV. In Tizen Studio open Device Manager, connect the TV,
import this folder as a project, sign it with your Samsung certificate profile, Run on TV (or Build Signed Package to get a .wgt).

No icon file is included (add a 117x117 icon.png and an <icon src="icon.png"/> line in config.xml if you want one).
Target TV: Samsung QE55Q70T (2020, Tizen 5.x). It plays HEVC and E-AC3 (DD+) natively, not DTS.
Remote keys: arrows move focus, Enter selects, Back closes menus or goes back, play/pause/FF/rewind keys work in the player.
