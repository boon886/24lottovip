import { Mail, Phone, MessageSquare, Send, Building, Clock } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import Link from 'next/link'

export default function ContactPage() {
  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl">
          ติดต่อเรา
        </h1>
        <p className="mt-4 text-xl text-gray-600">
          เราพร้อมให้ความช่วยเหลือและตอบทุกข้อสงสัยของคุณ
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        {/* Contact Form */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center text-2xl">
              <Send className="mr-3 h-6 w-6 text-blue-600" />
              ส่งข้อความถึงเรา
            </CardTitle>
            <CardDescription>
              กรอกแบบฟอร์มด้านล่างเพื่อส่งข้อความหาทีมงานของเราโดยตรง
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="name" className="text-sm font-medium">ชื่อของคุณ</label>
                <Input id="name" placeholder="กรอกชื่อของคุณ" />
              </div>
              <div className="space-y-2">
                <label htmlFor="email" className="text-sm font-medium">อีเมล</label>
                <Input id="email" type="email" placeholder="you@example.com" />
              </div>
              <div className="space-y-2">
                <label htmlFor="subject" className="text-sm font-medium">หัวข้อ</label>
                <Input id="subject" placeholder="เรื่องที่ต้องการติดต่อ" />
              </div>
              <div className="space-y-2">
                <label htmlFor="message" className="text-sm font-medium">ข้อความ</label>
                <Textarea id="message" placeholder="พิมพ์ข้อความของคุณที่นี่..." rows={5} />
              </div>
              <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700">
                <Send className="mr-2 h-4 w-4" />
                ส่งข้อความ
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Contact Information */}
        <div className="space-y-8">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center text-2xl">
                <MessageSquare className="mr-3 h-6 w-6 text-green-600" />
                ช่องทางการติดต่ออื่นๆ
              </CardTitle>
              <CardDescription>
                เลือกช่องทางที่สะดวกสำหรับคุณ
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 bg-green-100 rounded-full p-3">
                  <MessageSquare className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold">Line Official</h3>
                  <p className="text-gray-600">เพิ่มเพื่อนเพื่อรับข่าวสารและโปรโมชั่น</p>
                  <Link href="https://line.me/ti/p/~@example" target="_blank" rel="noopener noreferrer">
                    <Button variant="outline" className="mt-2 border-green-500 text-green-600 hover:bg-green-50 hover:text-green-700">
                      เพิ่มเพื่อน Line ID: @example
                    </Button>
                  </Link>
                </div>
              </div>
              <Separator />
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 bg-blue-100 rounded-full p-3">
                  <Mail className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold">อีเมล</h3>
                  <p className="text-gray-600">สำหรับสอบถามข้อมูลทั่วไป</p>
                  <a href="mailto:support@example.com" className="text-blue-600 hover:underline">
                    support@example.com
                  </a>
                </div>
              </div>
              <Separator />
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 bg-purple-100 rounded-full p-3">
                  <Phone className="h-6 w-6 text-purple-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold">โทรศัพท์</h3>
                  <p className="text-gray-600">สำหรับเรื่องเร่งด่วน</p>
                  <span className="text-purple-600 font-medium">02-123-4567</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center text-xl">
                <Clock className="mr-3 h-5 w-5 text-gray-600" />
                เวลาทำการ
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700">
                ทีมงานของเราพร้อมให้บริการทุกวัน ตลอด 24 ชั่วโมง
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
} 