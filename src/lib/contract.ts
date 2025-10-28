import { ethers } from 'ethers'
import { contractAddress } from './constants'
import CounterABI from './Counter.json'

interface CounterContractMethods {
  getCounter(): Promise<bigint>
  incrementCounter(): Promise<ethers.ContractTransactionResponse>
  decrementCounter(): Promise<ethers.ContractTransactionResponse>
  resetCounter(): Promise<ethers.ContractTransactionResponse>
  owner(): Promise<string>
}

export class CounterContractService {
  private contract: (ethers.Contract & CounterContractMethods) | null = null
  private provider: ethers.BrowserProvider | null = null
  private signer: ethers.JsonRpcSigner | null = null

  async connect(): Promise<void> {
  if (typeof window === 'undefined') {
    throw new Error('이 함수는 브라우저에서만 실행할 수 있습니다.')
  }

  if (!window.ethereum) {
    throw new Error('MetaMask가 설치되지 않았습니다.')
  }

  this.provider = new ethers.BrowserProvider(window.ethereum)
  
  // 네트워크 확인
  const network = await this.provider.getNetwork()
  const sepoliaChainId = 11155111n
  
  if (network.chainId !== sepoliaChainId) {
    try {
      // Sepolia로 전환 요청
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: '0xaa36a7' }], // Sepolia chainId in hex
      })
    } catch (error: unknown) {
      // 네트워크 추가가 필요한 경우
      if (error && typeof error === 'object' && 'code' in error && (error as { code: number }).code === 4902) {
        await window.ethereum.request({
          method: 'wallet_addEthereumChain',
          params: [{
            chainId: '0xaa36a7',
            chainName: 'Sepolia test network',
            nativeCurrency: {
              name: 'SepoliaETH',
              symbol: 'ETH',
              decimals: 18
            },
            rpcUrls: ['https://sepolia.infura.io/v3/'],
            blockExplorerUrls: ['https://sepolia.etherscan.io']
          }]
        })
      } else {
        throw new Error('Sepolia 테스트넷으로 전환해주세요.')
      }
    }
  }
  
  this.signer = await this.provider.getSigner()
  this.contract = new ethers.Contract(
    contractAddress,
    CounterABI,
    this.signer
  ) as ethers.Contract & CounterContractMethods
}

  async getCounter(): Promise<bigint> {
    if (!this.contract) throw new Error('컨트랙트에 연결되지 않았습니다.')
    return await this.contract.getCounter()
  }

  async incrementCounter(): Promise<void> {
    if (!this.contract) throw new Error('컨트랙트에 연결되지 않았습니다.')
    const tx = await this.contract.incrementCounter()
    await tx.wait()
  }

  async decrementCounter(): Promise<void> {
    if (!this.contract) throw new Error('컨트랙트에 연결되지 않았습니다.')
    const tx = await this.contract.decrementCounter()
    await tx.wait()
  }

  async resetCounter(): Promise<void> {
    if (!this.contract) throw new Error('컨트랙트에 연결되지 않았습니다.')
    const tx = await this.contract.resetCounter()
    await tx.wait()
  }

  async getOwner(): Promise<string> {
    if (!this.contract) throw new Error('컨트랙트에 연결되지 않았습니다.')
    return await this.contract.owner()
  }

  async getWalletAddress(): Promise<string> {
    if (!this.signer) throw new Error('지갑에 연결되지 않았습니다.')
    return await this.signer.getAddress()
  }

  isConnected(): boolean {
    return this.contract !== null
  }
}

export const counterService = new CounterContractService()