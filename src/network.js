// Tells the user which network they are on. No DOM.

const NOTICES = {
  testnet: { name: 'Testnet', text: 'Testnet: practice money only. Do not release goods.' },
  public: { name: 'Mainnet', text: 'Mainnet: real money.' },
};

export function networkName(network) {
  return NOTICES[network].name;
}

/**
 * Banner text for the selected network. The network can be changed while
 * listening, which does not move the live stream, so say so when they differ.
 */
export function networkNotice(selected, listeningOn = null) {
  const { name, text } = NOTICES[selected];
  if (listeningOn === null || listeningOn === selected) return text;
  return `${text} Still listening on ${networkName(listeningOn)}. Stop and start again to use ${name}.`;
}
