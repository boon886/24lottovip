import { useState, useEffect } from 'react'
import { lotteryService } from '@/services/lottery'
import type { LotteryTicket } from '@/types/lottery'

export function useLotteryTickets() {
  const [tickets, setTickets] = useState<LotteryTicket[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [nextDrawTime, setNextDrawTime] = useState<Date | null>(null)

  // โหลดข้อมูลตั๋วทั้งหมด
  const loadTickets = async () => {
    try {
      setIsLoading(true)
      setError(null)
      const [ticketsData, drawTime] = await Promise.all([
        lotteryService.getUserTickets(),
        lotteryService.getNextDrawTime()
      ])
      setTickets(ticketsData)
      setNextDrawTime(drawTime)
    } catch (err) {
      setError('ไม่สามารถโหลดข้อมูลตั๋วได้ กรุณาลองใหม่อีกครั้ง')
      console.error('Error loading tickets:', err)
    } finally {
      setIsLoading(false)
    }
  }

  // โหลดข้อมูลสถิติของตั๋ว
  const loadTicketStatistics = async (ticketId: string) => {
    try {
      return await lotteryService.getTicketStatistics(ticketId)
    } catch (err) {
      console.error('Error loading ticket statistics:', err)
      throw new Error('ไม่สามารถโหลดข้อมูลสถิติได้')
    }
  }

  useEffect(() => {
    loadTickets()
  }, [])

  return {
    tickets,
    isLoading,
    error,
    nextDrawTime,
    refreshTickets: loadTickets,
    loadTicketStatistics
  }
} 