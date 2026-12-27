# Writing the script

Audience: everyday Indian developers, no AI or maths background. Level: a friend explaining at a desk.

**Shape**
- Write the one-sentence message first. If a line doesn't serve it, cut it. One idea per video; extra depth is another video.
- One connected story: each part answers a question and raises the next. Never definition cards or a list of points.
- One relatable running example (courier parcel, phonebook, dhaba), kept from start to end. Don't stack analogies.
- Why before how. Only a handful of new terms, each introduced when the story needs it.
- Work each core term through with tiny numbers the viewer can check (0.9 x 2 = 1.8). Story alone was "too simple"; 13 dense parts was "too complex". Stay between.
- Hook in line 1, no greeting. End each part with a plain takeaway. Subscribe or question ask only at the end.
- Own words and examples; never a translated transcript. Aim for 5-9 minutes unless told otherwise.

**Format** (`yt-build.py` stops if the two files don't match)

`script.md`, read by the voice: Hindi in Devanagari, English words in English letters.
```
# Title

## 1. Hook
Browser में google.com लिखते हो, और page खुल जाता है।
```
`captions.txt`, shown on screen: the same lines in Roman Hinglish, the **same number of words per line**.
```
@ Hook
Browser mein google.com likhte ho, aur page khul jaata hai.
```
- One sentence or thought per row, about 14 words, 20 at most: a caption must fit two rows.
- At most 2,500 characters per chapter (one voice take, so the tone stays steady). 6-9 chapters is normal.
- Model: `yt/dns-demo/` (tiny, both files).
