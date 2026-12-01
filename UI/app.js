// Replace with the address of the contract YOU deploy
const contractAddress = "0x84A3a07BAD6F4Ad68D29Db91FcF031Efc44bA2a6";

// Only the parts of the ABI that this page uses
const contractABI = [
  {
    type: "function",
    name: "createIDCard",
    stateMutability: "nonpayable",
    inputs: [
      { name: "_fullName", type: "string" },
      { name: "_dateOfBirth", type: "uint256" },
      { name: "_nationality", type: "string" },
      { name: "_gender", type: "string" },
      { name: "_addressDetails", type: "string" },
    ],
    outputs: [],
  },
  {
    type: "function",
    name: "getIDCardDetails",
    stateMutability: "view",
    inputs: [{ name: "id", type: "uint256" }],
    outputs: [
      {
        name: "",
        type: "tuple",
        components: [
          { name: "id", type: "uint256" },
          { name: "fullName", type: "string" },
          { name: "dateOfBirth", type: "uint256" },
          { name: "nationality", type: "string" },
          { name: "gender", type: "string" },
          { name: "addressDetails", type: "string" },
          { name: "isActive", type: "bool" },
        ],
      },
    ],
  },
  {
    type: "function",
    name: "updateIDCard",
    stateMutability: "nonpayable",
    inputs: [
      { name: "id", type: "uint256" },
      { name: "_fullName", type: "string" },
      { name: "_dateOfBirth", type: "uint256" },
      { name: "_nationality", type: "string" },
      { name: "_gender", type: "string" },
      { name: "_addressDetails", type: "string" },
    ],
    outputs: [],
  },
  {
    type: "function",
    name: "deactivateIDCard",
    stateMutability: "nonpayable",
    inputs: [{ name: "id", type: "uint256" }],
    outputs: [],
  },
  {
    type: "function",
    name: "getUserCards",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256[]" }],
  },
  {
    type: "event",
    name: "IDCardCreated",
    anonymous: false,
    inputs: [
      { name: "id", type: "uint256", indexed: true },
      { name: "owner", type: "address", indexed: true },
    ],
  },
];

let web3;
let contract;

window.addEventListener("load", async () => {
  // Use MetaMask, with the Ronin Saigon network selected
  const provider = window.ethereum;
  if (!provider) {
    alert("Please install MetaMask to use this application.");
    return;
  }
  try {
    await provider.request({ method: "eth_requestAccounts" });
    web3 = new Web3(provider);
    // 202601 (hex 0x31769) is Saigon. Ask MetaMask to switch this site to it.
    const chainId = "0x31769";
    try {
      await provider.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId }],
      });
    } catch (error) {
      if (error.code !== 4902) throw error; // 4902 = network not added yet
      await provider.request({
        method: "wallet_addEthereumChain",
        params: [
          {
            chainId,
            chainName: "Ronin Saigon Testnet",
            nativeCurrency: { name: "RON", symbol: "RON", decimals: 18 },
            rpcUrls: ["https://saigon-testnet.roninchain.com/rpc"],
            blockExplorerUrls: ["https://saigon-explorer.roninchain.com/"],
          },
        ],
      });
    }
    const current = Number(await web3.eth.getChainId());
    if (current !== 202601) {
      alert("MetaMask is on chain ID " + current + ", but Saigon is 202601.");
      return;
    }
    contract = new web3.eth.Contract(contractABI, contractAddress);
    console.log("Contract ready:", contractAddress);
  } catch (error) {
    console.error("Connection failed:", error);
    alert("Could not connect. Check MetaMask and the contract address.");
  }
});

const $ = (id) => document.getElementById(id);
let loadedId = null; // the card currently open for viewing or editing
let busy = false;

function showStatus(message) {
  $("status").textContent = message;
}

// Checks the connection and network, then returns the current account
async function getAccount() {
  if (!contract)
    throw new Error("Not connected. Reload the page and approve MetaMask.");
  if (Number(await web3.eth.getChainId()) !== 202601) {
    throw new Error("Switch MetaMask to Ronin Saigon Testnet.");
  }
  const [account] = await web3.eth.getAccounts();
  if (!account) throw new Error("Unlock MetaMask and connect an account.");
  return account;
}

// Runs one action at a time and shows any error on the page
async function run(action) {
  if (busy) return showStatus("Please wait for the current action to finish.");
  busy = true;
  try {
    await action();
  } catch (error) {
    console.error(error);
    showStatus("Failed: " + error.message);
  } finally {
    busy = false;
  }
}

function sendOptions(account) {
  return {
    from: account,
    // Ronin requires a priority fee of at least 20 gwei
    maxPriorityFeePerGas: web3.utils.toWei("25", "gwei"),
    maxFeePerGas: web3.utils.toWei("30", "gwei"),
  };
}

// The date of birth is stored as a number such as 19650321
function readForm() {
  const values = ["name", "dob", "nationality", "gender", "address"].map((id) =>
    $(id).value.trim()
  );
  if (values.some((v) => !v)) throw new Error("Please fill in all fields.");
  values[1] = values[1].replaceAll("-", "");
  return values;
}

function formatDate(number) {
  const d = String(number);
  return d.length === 8
    ? `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6)}`
    : "";
}

async function fetchCard(id) {
  if (!/^\d+$/.test(id)) throw new Error("Please enter a numeric ID.");
  return contract.methods.getIDCardDetails(id).call();
}

function clearCard() {
  loadedId = null;
  $("cardDetails").textContent = "";
}

function showCard(card) {
  const rows = [
    ["ID", card.id],
    ["Status", card.isActive ? "✅ Active" : "❌ Deactivated"],
    ["Full name", card.fullName],
    ["Date of birth", formatDate(card.dateOfBirth) || "Not set"],
    ["Nationality", card.nationality || "Not set"],
    ["Gender", card.gender || "Not set"],
    ["Address", card.addressDetails || "Not set"],
  ];
  $("cardDetails").textContent = rows.map(([k, v]) => `${k}: ${v}`).join("\n");
}

async function loadCard(id) {
  clearCard();
  const card = await fetchCard(id);
  if (String(card.id) === "0") throw new Error("ID not found.");
  showCard(card);
  loadedId = String(card.id);
  $("manageId").value = loadedId;
  $("name").value = card.fullName;
  $("dob").value = formatDate(card.dateOfBirth);
  $("nationality").value = card.nationality;
  $("gender").value = card.gender;
  $("address").value = card.addressDetails;
  return card;
}

function registerID() {
  return run(async () => {
    const values = readForm();
    const account = await getAccount();
    showStatus("Approve in MetaMask, then wait for confirmation...");
    const receipt = await contract.methods
      .createIDCard(...values)
      .send(sendOptions(account));
    const newId = receipt.events.IDCardCreated.returnValues.id;
    showStatus("ID registered! Your ID number is " + newId);
  });
}

function viewCard() {
  return run(async () => {
    await getAccount();
    await loadCard($("manageId").value.trim());
    showStatus("Card loaded. You can edit it in the form above.");
  });
}

function showMyIDs() {
  return run(async () => {
    const account = await getAccount();
    const ids = await contract.methods.getUserCards().call({ from: account });
    $("myIds").textContent = ids.length
      ? "Created by this wallet: " + ids.join(", ")
      : "This wallet has not created any IDs.";
    showStatus("");
  });
}

// Update and deactivate share these ownership and status checks
async function checkCanManage(account) {
  const id = $("manageId").value.trim();
  if (!loadedId || id !== loadedId)
    throw new Error("Click View for this ID first.");
  const ids = await contract.methods.getUserCards().call({ from: account });
  if (!ids.map(String).includes(id)) {
    throw new Error("This wallet did not create that ID.");
  }
  const card = await fetchCard(id);
  if (!card.isActive) throw new Error("This ID is deactivated.");
  return id;
}

function updateCard() {
  return run(async () => {
    const account = await getAccount();
    const id = await checkCanManage(account);
    const values = readForm();
    showStatus("Approve in MetaMask, then wait for confirmation...");
    await contract.methods
      .updateIDCard(id, ...values)
      .send(sendOptions(account));
    await loadCard(id);
    showStatus("ID " + id + " updated.");
  });
}

function deactivateCard() {
  return run(async () => {
    const account = await getAccount();
    const id = await checkCanManage(account);
    if (!confirm(`Deactivate ID ${id}? This cannot be undone.`)) return;
    showStatus("Approve in MetaMask, then wait for confirmation...");
    await contract.methods.deactivateIDCard(id).send(sendOptions(account));
    await loadCard(id);
    showStatus("ID " + id + " deactivated.");
  });
}

function verifyID() {
  return run(async () => {
    const result = $("verificationResult");
    result.textContent = "";
    await getAccount();
    const card = await fetchCard($("verifyIdNumber").value.trim());
    if (String(card.id) === "0") result.textContent = "❌ ID not found!";
    else if (!card.isActive) result.textContent = "❌ ID is deactivated.";
    else result.textContent = "✅ Active ID, registered to " + card.fullName;
    showStatus("");
  });
}
