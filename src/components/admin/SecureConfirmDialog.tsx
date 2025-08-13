'use client'

import React, { useState } from 'react'
import { AlertTriangle, Lock, Eye, EyeOff } from 'lucide-react'

interface SecureConfirmDialogProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => Promise<void>
  title: string
  message: string
  confirmText: string
  requiresPassword?: boolean
  dangerLevel: 'medium' | 'high' | 'critical'
  itemCount?: number
  affectedItems?: string[]
}

const CONFIRMATION_PHRASES = {
  medium: 'DELETE',
  high: 'PERMANENTLY DELETE', 
  critical: 'DESTROY PERMANENTLY'
}

const DANGER_COLORS = {
  medium: {
    bg: 'bg-yellow-50 dark:bg-yellow-900/20',
    border: 'border-yellow-200 dark:border-yellow-800',
    text: 'text-yellow-800 dark:text-yellow-200',
    button: 'bg-yellow-600 hover:bg-yellow-700',
    icon: 'text-yellow-600'
  },
  high: {
    bg: 'bg-orange-50 dark:bg-orange-900/20', 
    border: 'border-orange-200 dark:border-orange-800',
    text: 'text-orange-800 dark:text-orange-200',
    button: 'bg-orange-600 hover:bg-orange-700',
    icon: 'text-orange-600'
  },
  critical: {
    bg: 'bg-red-50 dark:bg-red-900/20',
    border: 'border-red-200 dark:border-red-800', 
    text: 'text-red-800 dark:text-red-200',
    button: 'bg-red-600 hover:bg-red-700',
    icon: 'text-red-600'
  }
}

export function SecureConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText,
  requiresPassword = false,
  dangerLevel,
  itemCount,
  affectedItems
}: SecureConfirmDialogProps) {
  const [confirmPhrase, setConfirmPhrase] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  
  const requiredPhrase = CONFIRMATION_PHRASES[dangerLevel]
  const colors = DANGER_COLORS[dangerLevel]
  const isPhraseValid = confirmPhrase === requiredPhrase
  const isPasswordValid = !requiresPassword || password.length >= 6

  const handleConfirm = async () => {
    if (!isPhraseValid || !isPasswordValid) return

    try {
      setIsProcessing(true)
      await onConfirm()
      
      // Reset form
      setConfirmPhrase('')
      setPassword('')
      onClose()
    } catch (error) {
      console.error('Confirmation action failed:', error)
    } finally {
      setIsProcessing(false)
    }
  }

  const handleCancel = () => {
    setConfirmPhrase('')
    setPassword('')
    onClose()
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className={`mx-4 w-full max-w-md rounded-lg border ${colors.border} ${colors.bg} p-6 shadow-xl`}>
        {/* Header */}
        <div className="mb-4 flex items-center gap-3">
          <AlertTriangle className={`h-6 w-6 ${colors.icon}`} />
          <h3 className={`text-lg font-semibold ${colors.text}`}>
            {title}
          </h3>
        </div>

        {/* Message */}
        <div className="mb-4">
          <p className="text-sm text-gray-700 dark:text-gray-300 mb-3">
            {message}
          </p>
          
          {itemCount && itemCount > 0 && (
            <div className={`p-3 rounded ${colors.bg} border ${colors.border}`}>
              <p className={`text-sm font-medium ${colors.text}`}>
                This action will affect {itemCount} item{itemCount > 1 ? 's' : ''}:
              </p>
              {affectedItems && affectedItems.length > 0 && (
                <ul className="mt-2 text-xs text-gray-600 dark:text-gray-400 max-h-32 overflow-y-auto">
                  {affectedItems.slice(0, 5).map((item, index) => (
                    <li key={index} className="truncate">• {item}</li>
                  ))}
                  {affectedItems.length > 5 && (
                    <li className="italic">... and {affectedItems.length - 5} more</li>
                  )}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* Security Confirmation */}
        <div className="space-y-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Type <code className={`px-1 py-0.5 rounded text-xs ${colors.bg} ${colors.text} font-mono`}>{requiredPhrase}</code> to confirm:
            </label>
            <input
              type="text"
              value={confirmPhrase}
              onChange={(e) => setConfirmPhrase(e.target.value.toUpperCase())}
              className={`w-full px-3 py-2 border rounded-md text-sm font-mono ${
                confirmPhrase && !isPhraseValid 
                  ? 'border-red-300 dark:border-red-700' 
                  : 'border-gray-300 dark:border-gray-600'
              } bg-white dark:bg-gray-800`}
              placeholder={`Type "${requiredPhrase}"`}
              autoComplete="off"
              disabled={isProcessing}
            />
          </div>

          {requiresPassword && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                <Lock className="inline h-4 w-4 mr-1" />
                Confirm your password:
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3 py-2 pr-10 border border-gray-300 dark:border-gray-600 rounded-md text-sm bg-white dark:bg-gray-800"
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  disabled={isProcessing}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2 top-2 p-1 text-gray-400 hover:text-gray-600"
                  disabled={isProcessing}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-3 justify-end">
          <button
            onClick={handleCancel}
            disabled={isProcessing}
            className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={!isPhraseValid || !isPasswordValid || isProcessing}
            className={`px-4 py-2 text-sm font-medium text-white rounded-md disabled:opacity-50 disabled:cursor-not-allowed ${colors.button}`}
          >
            {isProcessing ? 'Processing...' : confirmText}
          </button>
        </div>
      </div>
    </div>
  )
}