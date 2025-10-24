"use client"

import { useState } from "react"
import { 
  HelpCircle, Search, ChevronDown, ChevronUp, PhoneCall, Mail, MessageSquare,
  Facebook, Youtube, Twitter, Instagram, FileText, Video, BookOpen, Info
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import Link from "next/link"
import { useMobile } from "@/hooks/use-mobile"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

type FaqItem = {
  question: string;
  answer: string;
  category: string;
};

export default function HelpPage() {
  const [activeTab, setActiveTab] = useState<string>("faq")
  const [searchQuery, setSearchQuery] = useState("")
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null)
  const isMobile = useMobile()

  const faqData: FaqItem[] = [
    {
      question: "ฉันจะเติมเงินเข้าระบบได้อย่างไร?",
      answer: "คุณสามารถเติมเงินได้หลายช่องทาง เช่น โอนผ่านธนาคาร, ทรูมันนี่, พร้อมเพย์ โดยเข้าไปที่เมนู 'เติมเงิน' จากนั้นเลือกช่องทางที่ต้องการและทำตามขั้นตอนที่ระบุ",
      category: "บัญชีและการเงิน",
    },
    {
      question: "ฉันจะถอนเงินออกจากระบบได้อย่างไร?",
      answer: "เข้าไปที่เมนู 'ถอนเงิน' กรอกจำนวนเงินที่ต้องการถอนและเลือกบัญชีธนาคารที่ต้องการให้โอนเงินเข้า ระบบจะดำเนินการโอนเงินเข้าบัญชีของคุณภายใน 15 นาที - 24 ชั่วโมง ขึ้นอยู่กับธนาคารปลายทาง",
      category: "บัญชีและการเงิน",
    },
    {
      question: "หวยออกกี่โมง?",
      answer: "เวลาออกหวยแต่ละประเภทจะแตกต่างกัน โดยหวยรัฐบาลไทยจะออกรางวัลเวลา 14:30 - 16:00 น. หวยต่างประเทศจะมีเวลาการออกรางวัลตามที่ระบุไว้ในแต่ละรายการ ส่วนหวยจับยี่กีออกทุก 15 นาที ตั้งแต่ 06:00 - 23:45 น.",
      category: "การแทงหวย",
    },
    {
      question: "อัตราจ่ายของหวยแต่ละประเภทเป็นอย่างไร?",
      answer: "อัตราการจ่ายเงินรางวัลจะแตกต่างกันตามประเภทของหวย โดยหวยรัฐบาลไทย 3 ตัวบนจ่าย 900 บาทต่อ 1 บาท, 2 ตัวบนจ่าย 90 บาทต่อ 1 บาท, 2 ตัวล่างจ่าย 90 บาทต่อ 1 บาท คุณสามารถดูอัตราการจ่ายทั้งหมดได้ที่หน้ารายละเอียดของหวยแต่ละประเภท",
      category: "การแทงหวย",
    },
    {
      question: "ฉันลืมรหัสผ่าน ต้องทำอย่างไร?",
      answer: "คุณสามารถกดที่ 'ลืมรหัสผ่าน' ในหน้าเข้าสู่ระบบ จากนั้นกรอกอีเมลที่ใช้สมัครสมาชิก ระบบจะส่งลิงก์สำหรับรีเซ็ตรหัสผ่านไปยังอีเมลของคุณ",
      category: "บัญชีและการเงิน",
    },
    {
      question: "ฉันจะเช็คผลหวยย้อนหลังได้อย่างไร?",
      answer: "เข้าไปที่เมนู 'ผลหวย' จากนั้นเลือกประเภทหวยที่ต้องการดูผล และเลือกวันที่ต้องการตรวจสอบผลย้อนหลัง ระบบจะแสดงผลหวยตามวันที่คุณเลือก",
      category: "ผลหวย",
    },
    {
      question: "ฉันจะดูประวัติการแทงหวยของตัวเองได้อย่างไร?",
      answer: "เข้าไปที่เมนู 'โพยหวย' ระบบจะแสดงประวัติการแทงหวยทั้งหมดของคุณ โดยคุณสามารถกรองข้อมูลตามประเภทหวย สถานะ หรือช่วงวันที่ได้",
      category: "การแทงหวย",
    },
    {
      question: "มีขั้นต่ำในการแทงหวยหรือไม่?",
      answer: "ขั้นต่ำในการแทงหวยแต่ละประเภทจะแตกต่างกัน โดยทั่วไปแล้วขั้นต่ำจะอยู่ที่ 1 บาทต่อตัวเลข และมีขั้นสูงสุดแตกต่างกันไปตามประเภทของหวย",
      category: "การแทงหวย",
    },
    {
      question: "การแจ้งเตือนทำงานอย่างไร?",
      answer: "ระบบจะส่งการแจ้งเตือนเมื่อมีเหตุการณ์สำคัญ เช่น หวยออกรางวัล, การเติมเงินสำเร็จ, การถอนเงินสำเร็จ, มีโปรโมชั่นใหม่ เป็นต้น คุณสามารถปรับการตั้งค่าการแจ้งเตือนได้ที่เมนู 'ตั้งค่า' > 'การแจ้งเตือน'",
      category: "ทั่วไป",
    },
    {
      question: "ฉันจะเปลี่ยนข้อมูลส่วนตัวได้อย่างไร?",
      answer: "เข้าไปที่เมนู 'โปรไฟล์' > 'แก้ไขโปรไฟล์' จากนั้นแก้ไขข้อมูลที่ต้องการและกด 'บันทึก'",
      category: "บัญชีและการเงิน",
    },
  ]

  const tabs = [
    { value: "faq", label: "คำถามที่พบบ่อย" },
    { value: "guide", label: "คู่มือการใช้งาน" },
    { value: "videos", label: "วิดีโอสอนใช้งาน" },
    { value: "contact", label: "ติดต่อสนับสนุน" },
  ]

  // กรองคำถามตามการค้นหา
  const filteredFaqs = faqData.filter(
    (faq) =>
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
  )

  // สลับการแสดง/ซ่อนคำตอบ
  const toggleFaq = (index: number) => {
    setExpandedFaq(expandedFaq === index ? null : index)
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-4 md:px-0 md:py-8">
      <div className="flex flex-col">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <HelpCircle className="h-6 w-6 md:h-7 md:w-7 text-blue-500" />
            <h1 className="text-xl md:text-3xl font-bold text-gray-900">ศูนย์ช่วยเหลือ</h1>
          </div>
          <Link href="/contact">
            <Button variant="outline" size={isMobile ? "sm" : "default"}>
              <PhoneCall className="h-4 w-4 mr-2" />
              ติดต่อเรา
            </Button>
          </Link>
        </div>

        {/* ช่องค้นหา */}
        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            type="text"
            placeholder="ค้นหาคำถามหรือความช่วยเหลือ..."
            className="pl-10 border-blue-200 focus-visible:ring-blue-500"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <Tabs defaultValue="faq" value={activeTab} className="w-full" onValueChange={setActiveTab}>
          {isMobile ? (
            <div className="mb-6">
              <Select onValueChange={setActiveTab} value={activeTab}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="เลือกหัวข้อ" />
                </SelectTrigger>
                <SelectContent>
                  {tabs.map((tab) => (
                    <SelectItem key={tab.value} value={tab.value}>{tab.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ) : (
            <TabsList className="grid w-full grid-cols-4 mb-6">
               {tabs.map((tab) => (
                <TabsTrigger key={tab.value} value={tab.value}>{tab.label}</TabsTrigger>
              ))}
            </TabsList>
          )}

          <TabsContent value="faq" className="mt-0">
            <Card>
              <CardHeader>
                <CardTitle>คำถามที่พบบ่อย</CardTitle>
                <CardDescription>
                  รวมคำถามยอดนิยมและคำตอบที่จะช่วยให้คุณเข้าใจการใช้งานเว็บไซต์ของเรามากขึ้น
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {filteredFaqs.length === 0 ? (
                  <div className="text-center py-8">
                    <HelpCircle className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500">ไม่พบคำถามที่ตรงกับการค้นหาของคุณ</p>
                    <p className="text-gray-400 text-sm">ลองค้นหาด้วยคำที่แตกต่างหรือติดต่อฝ่ายสนับสนุน</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {filteredFaqs.map((faq, index) => (
                      <div
                        key={index}
                        className="border border-gray-200 rounded-lg overflow-hidden transition-all"
                      >
                        <div
                          className={`flex justify-between items-center p-3 md:p-4 cursor-pointer hover:bg-blue-50 ${
                            expandedFaq === index ? "bg-blue-50" : ""
                          }`}
                          onClick={() => toggleFaq(index)}
                        >
                          <div className="flex items-start space-x-3">
                            <div className="bg-blue-100 text-blue-600 p-1 rounded-full mt-0.5 shrink-0">
                              <HelpCircle className="h-4 w-4" />
                            </div>
                            <h3 className="font-medium text-gray-800 text-sm md:text-base">{faq.question}</h3>
                          </div>
                          <div>
                            {expandedFaq === index ? (
                              <ChevronUp className="h-5 w-5 text-blue-500" />
                            ) : (
                              <ChevronDown className="h-5 w-5 text-gray-400" />
                            )}
                          </div>
                        </div>
                        {expandedFaq === index && (
                          <div className="p-3 md:p-4 bg-gray-50 border-t border-gray-200">
                            <div className="flex items-start space-x-3">
                              <div className="bg-green-100 text-green-600 p-1 rounded-full mt-0.5 shrink-0">
                                <Info className="h-4 w-4" />
                              </div>
                              <div>
                                <p className="text-gray-600 text-sm md:text-base">{faq.answer}</p>
                                <div className="mt-2 flex items-center">
                                  <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                                    {faq.category}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
              <CardFooter className="flex justify-center border-t pt-4">
                <p className="text-sm text-gray-500">
                  ไม่พบคำตอบที่คุณต้องการ?{" "}
                  <Link href="/contact" className="text-blue-600 hover:underline">
                    ติดต่อฝ่ายสนับสนุน
                  </Link>
                </p>
              </CardFooter>
            </Card>
          </TabsContent>

          <TabsContent value="guide" className="mt-0">
            <Card>
              <CardHeader>
                <CardTitle>คู่มือการใช้งาน</CardTitle>
                <CardDescription>คู่มือแนะนำการใช้งานเว็บไซต์ ขั้นตอนการแทงหวย และฟีเจอร์ต่างๆ</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    {
                      title: "วิธีการสมัครสมาชิก",
                      description: "ขั้นตอนการสมัครสมาชิกและการยืนยันบัญชี",
                      icon: <FileText className="h-5 w-5 text-blue-500" />,
                    },
                    {
                      title: "วิธีการเติมเงิน",
                      description: "คำแนะนำการเติมเงินผ่านช่องทางต่างๆ",
                      icon: <FileText className="h-5 w-5 text-green-500" />,
                    },
                    {
                      title: "วิธีการแทงหวย",
                      description: "ขั้นตอนการแทงหวยประเภทต่างๆ",
                      icon: <FileText className="h-5 w-5 text-purple-500" />,
                    },
                    {
                      title: "วิธีการถอนเงิน",
                      description: "คำแนะนำการถอนเงินและข้อควรระวัง",
                      icon: <FileText className="h-5 w-5 text-red-500" />,
                    },
                    {
                      title: "วิธีดูผลหวย",
                      description: "การตรวจผลรางวัลและเช็คผลย้อนหลัง",
                      icon: <FileText className="h-5 w-5 text-amber-500" />,
                    },
                    {
                      title: "วิธีใช้โปรโมชั่น",
                      description: "การรับและใช้โปรโมชั่นต่างๆ",
                      icon: <FileText className="h-5 w-5 text-indigo-500" />,
                    },
                  ].map((guide, index) => (
                    <Link href={`/guide/${index + 1}`} key={index}>
                      <div className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 hover:bg-blue-50 transition-colors">
                        <div className="flex items-start space-x-3">
                          <div className="p-2 bg-gray-100 rounded-full">{guide.icon}</div>
                          <div>
                            <h3 className="font-medium text-gray-800 mb-1 text-sm md:text-base">{guide.title}</h3>
                            <p className="text-sm text-gray-500">{guide.description}</p>
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </CardContent>
              <CardFooter className="flex justify-center border-t pt-4">
                <Button variant="outline" size="sm">
                  <BookOpen className="h-4 w-4 mr-2" />
                  ดูคู่มือทั้งหมด
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>

          <TabsContent value="videos" className="mt-0">
            <Card>
              <CardHeader>
                <CardTitle>วิดีโอสอนใช้งาน</CardTitle>
                <CardDescription>
                  เรียนรู้การใช้งานเว็บไซต์ของเราผ่านวิดีโอสอนใช้งานที่เข้าใจง่าย
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {[
                    {
                      title: "แนะนำเว็บไซต์ MG LOTTO",
                      description: "วิธีการใช้งานเว็บไซต์เบื้องต้น",
                      duration: "2:30 นาที",
                      icon: <Video className="h-5 w-5 text-blue-500" />,
                      thumbnail: "/placeholder.svg"
                    },
                    {
                      title: "วิธีเติมเงินเข้าระบบ",
                      description: "แนะนำขั้นตอนการเติมเงินอย่างละเอียด",
                      duration: "3:15 นาที",
                      icon: <Video className="h-5 w-5 text-green-500" />,
                      thumbnail: "/placeholder.svg"
                    },
                    {
                      title: "วิธีการแทงหวยออนไลน์",
                      description: "คำแนะนำการแทงหวยออนไลน์",
                      duration: "4:05 นาที",
                      icon: <Video className="h-5 w-5 text-purple-500" />,
                      thumbnail: "/placeholder.svg"
                    },
                    {
                      title: "สอนใช้งานฟีเจอร์ใหม่ล่าสุด",
                      description: "แนะนำการใช้งานฟีเจอร์ใหม่ๆ",
                      duration: "2:58 นาที",
                      icon: <Video className="h-5 w-5 text-indigo-500" />,
                      thumbnail: "/placeholder.svg"
                    },
                  ].map((video, index) => (
                    <Link href={`/videos/${index + 1}`} key={index}>
                      <div className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 hover:bg-blue-50 transition-colors">
                        <div className="flex items-start space-x-3">
                          <div className="p-2 bg-gray-100 rounded-full">{video.icon}</div>
                          <div>
                            <h3 className="font-medium text-gray-800 mb-1 text-sm md:text-base">{video.title}</h3>
                            <p className="text-sm text-gray-500">{video.description}</p>
                            <span className="text-xs text-gray-400 mt-2">{video.duration}</span>
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </CardContent>
              <CardFooter className="flex justify-center border-t pt-4">
                <Link href="https://www.youtube.com/channel/UC1234567890" target="_blank">
                  <Button variant="outline" size="sm" className="flex items-center">
                    <Youtube className="h-4 w-4 mr-2 text-red-500" />
                    ดูวิดีโอทั้งหมดบน YouTube
                  </Button>
                </Link>
              </CardFooter>
            </Card>
          </TabsContent>

          <TabsContent value="contact" className="mt-0">
            <Card>
              <CardHeader>
                <CardTitle>ติดต่อฝ่ายสนับสนุน</CardTitle>
                <CardDescription>
                  มีปัญหาหรือข้อสงสัย? ติดต่อทีมงานของเราได้ตลอด 24 ชั่วโมง
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-gray-600">
                  หากคุณไม่พบคำตอบที่ต้องการ หรือมีปัญหาเร่งด่วน กรุณาติดต่อทีมงานของเราผ่านช่องทางด้านล่าง
                </p>
                <div className="space-y-3">
                  <Link href="/contact" className="block">
                    <Button variant="outline" className="w-full justify-start">
                      <Mail className="mr-2 h-4 w-4" />
                      ส่งอีเมลหาเรา
                    </Button>
                  </Link>
                   <Link href="#" className="block">
                    <Button variant="outline" className="w-full justify-start">
                      <MessageSquare className="mr-2 h-4 w-4" />
                      Live Chat
                    </Button>
                  </Link>
                </div>
              </CardContent>
              <CardFooter className="border-t pt-4 text-center text-sm text-gray-500">
                เวลาทำการฝ่ายบริการลูกค้า: ทุกวัน 24 ชั่วโมง
              </CardFooter>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}