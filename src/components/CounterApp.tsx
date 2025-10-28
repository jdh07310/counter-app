'use client'

import { useState, useEffect } from 'react'
import { counterService } from '@/lib/contract'

export default function CounterApp() {
  const [counter, setCounter] = useState<bigint>(0n)
  const [isConnected, setIsConnected] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [owner, setOwner] = useState<string>('')
  const [walletAddress, setWalletAddress] = useState<string>('')

  const connectWallet = async () => {
    try {
      setError(null)
      setIsLoading(true)
      await counterService.connect()
      setIsConnected(true)
      await loadCounter()
      await loadOwner()
      await loadWalletAddress()
    } catch (err) {
      setError(err instanceof Error ? err.message : '지갑 연결에 실패했습니다.')
    } finally {
      setIsLoading(false)
    }
  }

  const loadCounter = async () => {
    try {
      const currentCounter = await counterService.getCounter()
      setCounter(currentCounter)
    } catch (err) {
      setError(err instanceof Error ? err.message : '카운터 값을 불러오는데 실패했습니다.')
    }
  }

  const loadOwner = async () => {
    try {
      const contractOwner = await counterService.getOwner()
      setOwner(contractOwner)
    } catch (err) {
      console.error('소유자 정보를 불러오는데 실패했습니다:', err)
    }
  }

  const loadWalletAddress = async () => {
    try {
      const address = await counterService.getWalletAddress()
      setWalletAddress(address)
    } catch (err) {
      console.error('지갑 주소를 불러오는데 실패했습니다:', err)
    }
  }

  const incrementCounter = async () => {
    try {
      setError(null)
      setIsLoading(true)
      await counterService.incrementCounter()
      await loadCounter()
    } catch (err) {
      setError(err instanceof Error ? err.message : '카운터 증가에 실패했습니다.')
    } finally {
      setIsLoading(false)
    }
  }

  const decrementCounter = async () => {
    try {
      setError(null)
      setIsLoading(true)
      await counterService.decrementCounter()
      await loadCounter()
    } catch (err) {
      setError(err instanceof Error ? err.message : '카운터 감소에 실패했습니다.')
    } finally {
      setIsLoading(false)
    }
  }

  const resetCounter = async () => {
    try {
      setError(null)
      setIsLoading(true)
      await counterService.resetCounter()
      await loadCounter()
    } catch (err) {
      setError(err instanceof Error ? err.message : '카운터 리셋에 실패했습니다.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (isConnected) {
      loadCounter()
    }
  }, [isConnected])

  return (
    <div className="max-w-md mx-auto bg-white dark:bg-gray-800 rounded-xl shadow-2xl p-8">
      <h2 className="text-3xl font-bold text-center mb-6 text-gray-800 dark:text-white">
        🔢 블록체인 카운터
      </h2>

      {!isConnected ? (
        <div className="text-center">
          <p className="text-gray-600 dark:text-gray-300 mb-6">
            MetaMask를 연결하여 시작하세요
          </p>
          <button
            onClick={connectWallet}
            disabled={isLoading}
            className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-bold py-3 px-8 rounded-lg transition-all transform hover:scale-105 shadow-lg"
          >
            {isLoading ? '연결 중...' : '🦊 지갑 연결'}
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="text-center bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-gray-700 dark:to-gray-600 rounded-lg p-6">
            <p className="text-sm text-gray-500 dark:text-gray-300 mb-2">
              현재 카운터 값
            </p>
            <div className="text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
              {counter.toString()}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={incrementCounter}
              disabled={isLoading}
              className="bg-green-500 hover:bg-green-600 disabled:bg-gray-400 text-white font-bold py-4 px-6 rounded-lg transition-all transform hover:scale-105 shadow-md text-2xl"
            >
              ➕
            </button>
            <button
              onClick={decrementCounter}
              disabled={isLoading}
              className="bg-red-500 hover:bg-red-600 disabled:bg-gray-400 text-white font-bold py-4 px-6 rounded-lg transition-all transform hover:scale-105 shadow-md text-2xl"
            >
              ➖
            </button>
          </div>

          <button
            onClick={resetCounter}
            disabled={isLoading}
            className="w-full bg-yellow-500 hover:bg-yellow-600 disabled:bg-gray-400 text-white font-bold py-3 px-6 rounded-lg transition-all transform hover:scale-105 shadow-md"
          >
            🔄 리셋
          </button>

          {(owner || walletAddress) && (
            <div className="text-center text-sm text-gray-500 dark:text-gray-400 space-y-2 bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
              {owner && (
                <div>
                  <p className="font-semibold">컨트랙트 소유자:</p>
                  <p className="font-mono text-xs break-all">{owner}</p>
                </div>
              )}
              {walletAddress && (
                <div>
                  <p className="font-semibold">연결된 지갑:</p>
                  <p className="font-mono text-xs break-all">{walletAddress}</p>
                </div>
              )}
            </div>
          )}

          {error && (
            <div className="bg-red-100 dark:bg-red-900 border-l-4 border-red-500 text-red-700 dark:text-red-300 px-4 py-3 rounded">
              <p className="text-sm">{error}</p>
            </div>
          )}

          {isLoading && (
            <div className="text-center">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                트랜잭션 처리 중...
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}