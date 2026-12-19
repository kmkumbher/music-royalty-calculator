# 🎵 Music Royalty Calculator

A free, open-source tool that helps independent artists, producers and small labels answer three questions:

1. **How much did my streams earn?** Enter streams per platform (Spotify, Apple Music, YouTube, etc.) and see the gross amount.
2. **What's left after fees?** Subtract the distributor's commission and any withholding tax.
3. **Who gets what?** Split the net amount between artist, producer, label or anyone else, in USD and in your own currency (PKR, INR, AED, GBP, EUR).

It also has a **goal planner**: tell it how much you want to earn, and it shows how many streams you need at your current platform mix.

Built in Pakistan for the independent music community.

### [▶ Open the calculator — free, no sign-up](https://kmkumbher.github.io/music-royalty-calculator/)

## Features

- Add, remove and rename platforms, and set your own rate per 1,000 streams
- Royalty split table with a warning when shares don't add up to 100%
- Currency conversion with your own exchange rate
- Download a CSV statement you can open in Excel or Google Sheets
- Copy a shareable link that holds all your numbers (nothing is sent to any server)
- Print or save as PDF
- Remembers your last numbers in your browser
- Works on phones, light and dark mode
- No sign-up, no tracking, no dependencies: plain HTML and JavaScript

## Use it

Use it online at **https://kmkumbher.github.io/music-royalty-calculator/**, or open `index.html` in any browser.

## Important

The default rates are **rough illustrative averages**, not official figures. Real payouts change by country, by free vs. premium listeners, and from month to month. For accurate results, replace the rates with the ones from your own distributor statements. This tool gives estimates, not financial or legal advice.

## Development

```bash
node test.js     # run the tests
```

The core maths lives in `calculator.js` and works both in the browser and in Node, so it can be reused in other projects.

## Contributing

Pull requests are welcome, especially:

- Urdu, Sindhi, Punjabi and other language translations
- Better default rates backed by public sources
- More currencies
- Charts for monthly statements

## License

[MIT](LICENSE) © Khair Muhammad Kumbher
