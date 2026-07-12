# Picture in Picture [![Chat](https://img.shields.io/badge/chat-on%20discord-7289da.svg)](https://deckbrew.xyz/discord)

Watch a local video, website, or stream while you game.

Local files can be entered as an absolute path, such as
`/home/deck/Videos/movie.mp4`, or with the Deck user's home shortcut, such as
`~/Videos/movie.webm`. Playback support depends on the codecs available in
Steam's embedded Chromium browser; MP4 and WebM are the recommended formats.
The **Browse files** control opens Decky's file picker with common video formats
and mounted storage available for navigation. Turn on **SD card** to browse from
`/run/media/deck`; leave it off to browse internal storage from
`/home/deck/Videos`.

For local files selected with **Browse files**, the plugin detects the first
video stream's dimensions and automatically sizes the PiP frame to the video's
display aspect ratio.

Enable **Auto-play next file** to continue through supported videos in the same
folder in alphabetical order. Each next file is probed before playback so the
PiP frame follows its display aspect ratio.

![Screenshot of PiP mode](picture.jpg)

![Screenshot of Expand mode](expand.jpg)
