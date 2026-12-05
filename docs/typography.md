# Typography notes

Keep Open Sauce Two for now. Plus Jakarta Sans is a viable variable replacement
if we can tune word spacing and the default body and heading weights. Recheck
line wrapping on the homepage, in “My UX Design Principles,” and in the web
résumé. Compare the Modernist and Mosaic card fronts in the brand kit before
adopting it there.

The Open Sauce Two WOFF2s are full-face conversions of the original upstream
TTFs, one file per weight and style. To regenerate a face from its upstream
TTF, use FontTools with WOFF support (`pip install 'fonttools[woff]'`) and run
`fonttools ttLib.woff2 compress OpenSauceTwo-Regular.ttf`.
