# Stellar Soundbox

**Live demo:** https://just-busayo.github.io/stellar-soundbox/

Tested with a real payment on Stellar testnet.

A payment soundbox for traders, built on Stellar. Open it on a phone, enter your public
address, and it reads each incoming payment aloud. Sellers hear the money arrive instead
of trusting a screenshot.

- Reads XLM and Circle's USDC and EURC
- Warns about other tokens, including fake "USDC"
- English and Naija Pidgin
- No backend, no secret key, no build step

## Run it
Needs Node 22+ (tests) and Python 3 (local server).

    npm test
    npm start      # open http://localhost:8000

## Try it on testnet
1. Create two testnet accounts in Stellar Lab and fund them with Friendbot.
2. Paste the first public address into the app, choose Testnet, press Start.
3. Send XLM from the second account. You should hear it within a few seconds.

## Limits
- This is early software. Confirm large payments in your own wallet too.
- Keep the page open and the screen on.
- Payments made through smart contracts are not detected yet.

## License
MIT
