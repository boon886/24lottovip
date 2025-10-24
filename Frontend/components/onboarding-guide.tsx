"use client"

import { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"

type OnboardingStep = {
  title: string
  description: string
  image: string
  buttonText?: string
  buttonLink?: string
}

const onboardingSteps: OnboardingStep[] = [
  {
    title: 'ยินดีต้อนรับสู่ MG Lottery',
    description: 'เว็บแทงหวยออนไลน์อันดับ 1 ที่จ่ายสูงถึงบาทละ 900 บาท เรียนรู้วิธีการใช้งานได้ง่ายๆ',
    image: '/images/onboarding/welcome.png',
  },
  {
    title: 'แทงหวยได้ทุกประเภท',
    description: 'รองรับหวยทุกชนิด ทั้งหวยรัฐบาลไทย หวยลาว หวยฮานอย หวยยี่กี หวยหุ้น และอื่นๆ อีกมากมาย',
    image: '/images/onboarding/lottery-types.png',
    buttonText: 'ดูประเภทหวยทั้งหมด',
    buttonLink: '/lottery-betting',
  },
  {
    title: 'จับยี่กีออกทุก 15 นาที',
    description: 'หวยยี่กีออกผลทุก 15 นาที 88 รอบต่อวัน เล่นได้ตลอด 24 ชั่วโมง',
    image: '/images/onboarding/yeekee.png',
    buttonText: 'เล่นหวยยี่กี',
    buttonLink: '/lottery-yeekee',
  },
  {
    title: 'ฝาก-ถอนรวดเร็ว ปลอดภัย',
    description: 'ฝากเงินเข้าบัญชีอัตโนมัติ ถอนเงินรวดเร็วภายใน 1 นาที รองรับทุกธนาคารชั้นนำ',
    image: '/images/onboarding/deposit.png',
    buttonText: 'ฝากเงินเลย',
    buttonLink: '/financial-summary/deposit',
  },
]

export default function OnboardingGuide() {
  const [showOnboarding, setShowOnboarding] = useState(false)
  const [firstTimeVisit, setFirstTimeVisit] = useState(true)
  const [currentStep, setCurrentStep] = useState(0)
  const [showBubble, setShowBubble] = useState(false)
  
  useEffect(() => {
    // ตรวจสอบว่าเป็นการเข้าชมครั้งแรกหรือไม่
    const hasVisitedBefore = localStorage.getItem('hasVisitedBefore')
    
    if (!hasVisitedBefore) {
      // ถ้าเป็นการเข้าชมครั้งแรก ให้แสดงหน้าต้อนรับหลังจาก 1 วินาที
      const timer = setTimeout(() => {
        setShowOnboarding(true)
      }, 1000)
      
      // บันทึกว่าเคยเข้าชมแล้ว
      localStorage.setItem('hasVisitedBefore', 'true')
      
      return () => clearTimeout(timer)
    } else {
      setFirstTimeVisit(false)
      
      // สำหรับผู้ใช้เก่า แสดงปุ่มวงกลมหลังจาก 3 วินาที
      const timer = setTimeout(() => {
        setShowBubble(true)
      }, 3000)
      
      return () => clearTimeout(timer)
    }
  }, [])
  
  const handleCloseOnboarding = () => {
    setShowOnboarding(false)
    setShowBubble(true) // แสดงปุ่มวงกลมหลังจากปิด
  }
  
  const handleNextStep = () => {
    if (currentStep < onboardingSteps.length - 1) {
      setCurrentStep(currentStep + 1)
    } else {
      handleCloseOnboarding()
    }
  }
  
  const handlePreviousStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }
  
  const currentOnboardingStep = onboardingSteps[currentStep]
  
  return (
    <>
      {/* Dialog แสดงแนะนำการใช้งานสำหรับผู้ใช้งานใหม่ */}
      <Dialog open={showOnboarding} onOpenChange={setShowOnboarding}>
        <DialogContent className="sm:max-w-[500px] p-0 overflow-hidden">
          <div className="relative w-full aspect-[4/3]">
            <Image 
              src={currentOnboardingStep.image || '/images/onboarding/default.png'} 
              alt={currentOnboardingStep.title}
              fill
              className="object-cover"
            />
            <div className="absolute bottom-0 left-0 right-0 h-1/2 bg-gradient-to-t from-black/70 to-transparent" />
          </div>
          
          <div className="p-6 pt-4">
            <DialogHeader>
              <DialogTitle className="text-xl text-center">{currentOnboardingStep.title}</DialogTitle>
              <DialogDescription className="text-center">
                {currentOnboardingStep.description}
              </DialogDescription>
            </DialogHeader>
            
            {currentOnboardingStep.buttonText && currentOnboardingStep.buttonLink && (
              <div className="mt-4 flex justify-center">
                <Link href={currentOnboardingStep.buttonLink}>
                  <Button className="bg-gradient-to-r from-blue-600 to-blue-700">
                    {currentOnboardingStep.buttonText}
                  </Button>
                </Link>
              </div>
            )}
            
            <div className="mt-6 flex items-center justify-between">
              <div className="flex space-x-1">
                {onboardingSteps.map((_, index) => (
                  <div
                    key={index}
                    className={`h-2 rounded-full transition-all ${
                      index === currentStep
                        ? 'w-4 bg-blue-500'
                        : 'w-2 bg-gray-300'
                    }`}
                  />
                ))}
              </div>
              
              <div className="flex space-x-2">
                {currentStep > 0 && (
                  <Button variant="outline" size="sm" onClick={handlePreviousStep}>
                    ย้อนกลับ
                  </Button>
                )}
                
                <Button size="sm" onClick={handleNextStep}>
                  {currentStep < onboardingSteps.length - 1 ? 'ถัดไป' : 'เริ่มใช้งาน'}
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      
      {/* ปุ่มวงกลมมุมขวาล่าง สำหรับเปิดคู่มือการใช้งาน */}
      {showBubble && (
        <div className="fixed bottom-20 md:bottom-4 right-4 z-40">
          <Button
            className="w-12 h-12 rounded-full bg-gradient-to-r from-blue-600 to-blue-700 shadow-lg flex items-center justify-center"
            onClick={() => setShowOnboarding(true)}
          >
            <svg 
              xmlns="http://www.w3.org/2000/svg" 
              width="24" 
              height="24" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="2" 
              strokeLinecap="round" 
              strokeLinejoin="round"
              className="text-white"
            >
              <circle cx="12" cy="12" r="10"></circle>
              <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path>
              <line x1="12" y1="17" x2="12.01" y2="17"></line>
            </svg>
          </Button>
        </div>
      )}
      
      {/* คำแนะนำเล็กๆ สำหรับผู้ใช้ไม่ว่าจะเป็นผู้ใช้ใหม่หรือเก่า */}
      {firstTimeVisit && !showOnboarding && (
        <Card className="mb-4 border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50">
          <CardContent className="p-4">
            <div className="flex items-start">
              <div className="mr-4 bg-blue-500 p-3 rounded-full">
                <svg 
                  xmlns="http://www.w3.org/2000/svg" 
                  width="24" 
                  height="24" 
                  viewBox="0 0 24 24" 
                  fill="none" 
                  stroke="currentColor" 
                  strokeWidth="2" 
                  strokeLinecap="round" 
                  strokeLinejoin="round"
                  className="text-white"
                >
                  <polyline points="9 11 12 14 22 4"></polyline>
                  <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path>
                </svg>
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-lg text-blue-800">เริ่มต้นใช้งาน MG Lottery</h3>
                <p className="text-sm text-blue-700 mt-1">
                  แทงหวยง่ายๆ จ่ายสูงสุด จ่ายจริง รวดเร็ว ปลอดภัย 100%
                </p>
                <div className="mt-3 flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
                  <Button
                    className="text-sm bg-blue-600 hover:bg-blue-700"
                    onClick={() => setShowOnboarding(true)}
                  >
                    แนะนำการใช้งาน
                  </Button>
                  <Link href="/lottery-betting">
                    <Button variant="outline" className="text-sm border-blue-300 text-blue-700 hover:bg-blue-50">
                      เริ่มแทงหวยเลย
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </>
  )
} 