# Blockchain ID Card System

A demo app for managing ID cards with a Solidity smart contract on the **Ronin Saigon testnet**.

> ⚠️ **Use made-up details only.** Everything you save is public, and old values remain in the blockchain's history. This is a learning project, not a real identity system.

## Features

- Register an ID card (name, date of birth, nationality, gender, address)
- List the IDs your wallet created
- View a card
- Update or deactivate your own cards (deactivation can't be undone)
- Verify whether an ID is active

## Project structure

- **Contract folder:** the Solidity smart contract (`BlockchainIDCard`)
- **Frontend folder:** `index.html`, `app.js` and `style.css`

The frontend uses plain HTML, CSS and JavaScript with Web3.js 1.7.4. No `npm install` is needed.

## Requirements

- Git
- A browser with [MetaMask](https://metamask.io/)
- Python 3
- An internet connection
- Test RON (free test funds, needed for transactions that change data)

## Quick start

This uses the contract address already set in `app.js`.

### 1. Clone the repository

```bash
git clone https://github.com/pravas240/Blockchain-ID-card-system.git
```

### 2. Add Ronin Saigon to MetaMask

Add a custom network with these settings:

| Setting | Value |
|---|---|
| Network name | Ronin Saigon Testnet |
| RPC URL | `https://saigon-testnet.roninchain.com/rpc` |
| Chain ID | `202601` |
| Currency symbol | `RON` |
| Block explorer | `https://saigon-explorer.roninchain.com/` |

Select this network. Using a separate test-only account is recommended.

### 3. Get test RON

Request test RON for your MetaMask address from the [Ronin Faucet](https://faucet.roninchain.com/).

### 4. Start the website

Open a terminal in the **frontend folder** (the one containing `index.html`) and run:

```bash
python -m http.server 8000
```

If `python` doesn't work, try `py` on Windows or `python3` on macOS and Linux.

### 5. Open the app

Keep the terminal running. In the browser that has MetaMask, go to <http://localhost:8000>. Unlock MetaMask and approve the connection.

Press **Ctrl+C** in the terminal to stop the server.

## Using the app

| Task | Steps |
|---|---|
| Register | Fill in all fields, click **Register New ID**, approve in MetaMask and note the ID number |
| List your IDs | Click **My IDs** |
| View | Enter an ID number under **Manage ID** and click **View** |
| Update | **View** the card, edit the form at the top and click **Update** |
| Deactivate | **View** the card, click **Deactivate** and confirm |
| Verify | Enter an ID number under **Verify ID** and click **Verify** |

ID numbers are assigned automatically by the contract. Only the wallet that created a card can update or deactivate it.

## Deploy your own contract (optional)

Do this if you want a separate set of cards, or if you change the contract.

1. Open [Remix](https://remix.ethereum.org) and paste in the contract from the contract folder.
2. Compile it with a Solidity 0.8.x compiler.
3. Under **Deploy & Run**, set the environment to your MetaMask browser wallet, **not Remix VM**.
4. Check that the chain ID is `202601`.
5. Select **BlockchainIDCard**, click **Deploy** and approve in MetaMask.
6. Copy the new **contract address** (not your wallet address).
7. In `app.js`, replace the value of `contractAddress`.
8. Reload the website.

Cards from the old contract don't move to the new one. If you change the contract's functions or data, update the ABI and code in `app.js` too.

**Current deployment:** `0x84A3a07BAD6F4Ad68D29Db91FcF031Efc44bA2a6` (Ronin Saigon)

## Troubleshooting

| Problem | What to try |
|---|---|
| "Please install MetaMask" | Open the app in the browser that has MetaMask, and check the extension is enabled |
| Wrong network, or "Switch MetaMask..." | Select Ronin Saigon (`202601`), then reload |
| "Not connected" | Unlock MetaMask, reload and approve the connection |
| Fee or priority fee too low | Ronin requires a priority fee of at least 20 gwei. The app requests a 25 gwei priority fee and a 30 gwei maximum fee, so check that MetaMask hasn't lowered them |
| Transaction failed | Check the error in MetaMask or the block explorer before retrying |
| "ID not found" | Use the number assigned at registration, and check the contract address |
| Old page or missing styles | Start the server in the frontend folder, then press **Ctrl+F5** (**Cmd+Shift+R** on macOS) |
| Other errors | Press **F12** and check the **Console** tab |

Never share your private key or recovery phrase, or commit them to the repository.

## Known limitations

- **No privacy:** anyone can read the stored card details.
- **No identity verification:** anyone can create a card with any details. "Active" doesn't prove who someone is.
- **Updates after deactivation:** the website blocks them, but the contract still lets the owner update a deactivated card directly.

## Possible improvements

- Allow only approved issuers to create and manage cards
- Block updates to deactivated cards in the contract
- Redesign the system to keep personal data off the blockchain
- Add automated contract tests
