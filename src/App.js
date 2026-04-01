// src/App.js
import { useState } from 'react';
import { ethers } from 'ethers';
import MyNFT_ABI from './utils/MyNFT.json';
import './App.css';

// ==================================================================
// !!! CẬP NHẬT 2 GIÁ TRỊ NÀY !!!
// Dán địa chỉ hợp đồng của SV từ Bước 1.3
const contractAddress = "0x44Dccd011d48b14c8F5DdBB4709916539c371caF"; 
// Dán URL metadata của SV từ Bước 1.1
const metadataURI = "https://gateway.pinata.cloud/ipfs/bafkreidhhglesdjwwujhlzrk7jwrzehzryk4thlg2n5wklmxqaaa6hkzxq";
// ==================================================================

function App() {
  const [walletAddress, setWalletAddress] = useState(null);
  const [mintingStatus, setMintingStatus] = useState(null);
  const [txHash, setTxHash] = useState(null);
  const [searchId, setSearchId] = useState('');     // Lưu ID người dùng nhập
  const [nftMetadata, setNftMetadata] = useState(null); // Lưu thông tin NFT sau khi fetch
  const [loading, setLoading] = useState(false);    // Trạng thái chờ khi đang tải
  

  async function connectWallet() {
    if (typeof window.ethereum !== 'undefined') {
      console.log('MetaMask is installed!');
      try {
        // ÉP CHUYỂN SANG SEPOLIA (ChainId: 0xaa36a7)
        await window.ethereum.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: '0xaa36a7' }], 
        });

        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
        setWalletAddress(accounts[0]);
        console.log('Connected account:', accounts[0]);

      } catch (error) {
        console.error('User denied account access', error);
      }
    } else {
      console.log('Please install MetaMask!');
      alert('Please install MetaMask!');
    }
  }

  async function handleMint() {
    if (!walletAddress) {
      alert("Please connect your wallet first.");
      return;
    }
    
    if (typeof window.ethereum !== 'undefined') {
      const provider = new ethers.providers.Web3Provider(window.ethereum);
      const signer = provider.getSigner();
      const nftContract = new ethers.Contract(contractAddress, MyNFT_ABI, signer);

      try {
        setMintingStatus('Minting... Vui lòng xác nhận giao dịch trên MetaMask.');
        setTxHash(null);
        //Số tiền cần gửi kèm khi mint 
        const minPrice = "0.001"; 
        const priceInWei = ethers.utils.parseEther(minPrice);

        const tx = await nftContract.safeMint(walletAddress, metadataURI, {
          value: priceInWei
        });
        console.log('Transaction sent:', tx.hash);
        
        setMintingStatus('Đang chờ giao dịch được xác nhận...');
        await tx.wait();
        
        console.log('Transaction confirmed!');
        setMintingStatus('Mint thành công!');
        setTxHash(tx.hash);

      } catch (error) {
        console.error('Minting failed:', error);
        setMintingStatus(`Mint thất bại: ${error.message}`);
      }
    }
  }

  async function getNFTData() {
    if (!searchId) return alert("Vui lòng nhập Token ID");
    
    try {
      setLoading(true);
      setNftMetadata(null); // Reset dữ liệu cũ

      const provider = new ethers.providers.Web3Provider(window.ethereum);
      const nftContract = new ethers.Contract(contractAddress, MyNFT_ABI, provider);

      // 1. Gọi hàm tokenURI trên Smart Contract (không tốn gas vì là hàm view)
      const uri = await nftContract.tokenURI(searchId);

      // 2. Chuyển đổi gateway để trình duyệt đọc được
      const gatewayUri = uri.replace("ipfs://", "https://gateway.pinata.cloud/ipfs/");

      // 3. Fetch file JSON từ IPFS
      const response = await fetch(gatewayUri);
      const data = await response.json();

      // 4. Xử lý đường dẫn hình ảnh bên trong JSON
      if (data.image && data.image.startsWith("ipfs://")) {
        data.image = data.image.replace("ipfs://", "https://gateway.pinata.cloud/ipfs/");
      }

      setNftMetadata(data);
    } catch (error) {
      console.error("Lỗi:", error);
      alert("Không tìm thấy NFT hoặc ID này chưa được Mint!");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="App">
      <header className="App-header">
        <h1>My NFT DApp</h1>
        
        <button onClick={connectWallet} className="connect-button">
          {walletAddress 
            ? `Connected: ${walletAddress.substring(0, 6)}...${walletAddress.substring(38)}` 
            : 'Connect Wallet'}
        </button>

        {walletAddress && (
          <div className="mint-container">
            <button onClick={handleMint} className="mint-button">Mint My NFT</button>
            {mintingStatus && <p className="status-text">{mintingStatus}</p>}
            {txHash && (
              <p className="tx-link">
                Xem giao dịch: 
                <a href={`https://sepolia.etherscan.io/tx/${txHash}`} target="_blank" rel="noopener noreferrer">Etherscan</a>
              </p>
            )}
          </div>
        )}
        <div className="search-container" style={{ marginTop: '40px', padding: '20px', borderTop: '1px solid #444' }}>
          <h3>Tra cứu NFT đã Mint</h3>
          <input 
            type="number" 
            placeholder="Nhập Token ID" 
            value={searchId}
            onChange={(e) => setSearchId(e.target.value)}
            style={{ padding: '10px', borderRadius: '5px', border: 'none', marginRight: '10px' }}
          />
          <button onClick={getNFTData} className="mint-button" style={{ backgroundColor: '#2ecc71' }}>
            {loading ? 'Đang tải...' : 'Xem chi tiết'}
          </button>

          {nftMetadata && (
            <div className="nft-card" style={{ marginTop: '20px', backgroundColor: '#333', padding: '15px', borderRadius: '10px' }}>
              <img src={nftMetadata.image} alt="NFT" style={{ width: '200px', borderRadius: '10px' }} />
              <h4 style={{ color: '#fff' }}>{nftMetadata.name}</h4>
              <p style={{ fontSize: '14px', color: '#ccc' }}>{nftMetadata.description}</p>
            </div>
          )}
        </div>

      </header>
    </div>
  );
}

export default App;