"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { ContentType } from "@/components/dashboard/dynamic-content-section"
import { Save, Plus, Trash2, Eye, Upload, RefreshCw } from "lucide-react"

interface ContentItem {
  id: string
  type: ContentType
  title: string
  content: string
  isActive: boolean
  position: number
  expiryDate?: string
  imageSrc?: string
}

export default function DynamicContentManager() {
  const [contentItems, setContentItems] = useState<ContentItem[]>([
    {
      id: "1",
      type: "lottery-results",
      title: "ผลหวยล่าสุด",
      content: "แสดงผลหวยล่าสุดจากทุกประเภท",
      isActive: true,
      position: 1,
    },
    {
      id: "2",
      type: "promotions",
      title: "โปรโมชันพิเศษประจำเดือน",
      content: "รับโบนัส 100% สำหรับสมาชิกใหม่",
      isActive: true,
      position: 2,
      expiryDate: "2023-12-31",
      imageSrc: "/lottery-promotion-banner.png",
    },
  ])

  const [currentTab, setCurrentTab] = useState<"list" | "edit" | "preview">("list")
  const [editingItem, setEditingItem] = useState<ContentItem | null>(null)

  // ฟังก์ชันสำหรับเพิ่มรายการใหม่
  const addNewItem = () => {
    const newItem: ContentItem = {
      id: Date.now().toString(),
      type: "lottery-results",
      title: "รายการใหม่",
      content: "",
      isActive: true,
      position: contentItems.length + 1,
    }
    setContentItems([...contentItems, newItem])
    setEditingItem(newItem)
    setCurrentTab("edit")
  }

  // ฟังก์ชันสำหรับแก้ไขรายการ
  const editItem = (item: ContentItem) => {
    setEditingItem({ ...item })
    setCurrentTab("edit")
  }

  // ฟังก์ชันสำหรับลบรายการ
  const deleteItem = (id: string) => {
    setContentItems(contentItems.filter((item) => item.id !== id))
  }

  // ฟังก์ชันสำหรับบันทึกการแก้ไข
  const saveItem = () => {
    if (!editingItem) return

    const updatedItems = contentItems.map((item) => (item.id === editingItem.id ? editingItem : item))
    setContentItems(updatedItems)
    setCurrentTab("list")
    setEditingItem(null)
  }

  // ฟังก์ชันสำหรับเปลี่ยนตำแหน่ง
  const moveItem = (id: string, direction: "up" | "down") => {
    const index = contentItems.findIndex((item) => item.id === id)
    if ((direction === "up" && index === 0) || (direction === "down" && index === contentItems.length - 1)) {
      return
    }

    const newItems = [...contentItems]
    const targetIndex = direction === "up" ? index - 1 : index + 1
    const temp = newItems[targetIndex]
    newItems[targetIndex] = { ...newItems[index], position: targetIndex + 1 }
    newItems[index] = { ...temp, position: index + 1 }
    setContentItems(newItems)
  }

  // ฟังก์ชันสำหรับเปลี่ยนสถานะการเปิดใช้งาน
  const toggleActive = (id: string) => {
    setContentItems(contentItems.map((item) => (item.id === id ? { ...item, isActive: !item.isActive } : item)))
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>จัดการเนื้อหาที่ปรับแต่งได้</CardTitle>
        <CardDescription>จัดการเนื้อหาที่แสดงในส่วนที่ปรับแต่งได้บนหน้าแรกของเว็บไซต์</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs value={currentTab} onValueChange={(value) => setCurrentTab(value as any)}>
          <TabsList className="mb-4">
            <TabsTrigger value="list">รายการเนื้อหา</TabsTrigger>
            <TabsTrigger value="edit" disabled={!editingItem}>
              แก้ไขเนื้อหา
            </TabsTrigger>
            <TabsTrigger value="preview">ตัวอย่าง</TabsTrigger>
          </TabsList>

          <TabsContent value="list">
            <div className="mb-4">
              <Button onClick={addNewItem}>
                <Plus className="w-4 h-4 mr-2" />
                เพิ่มเนื้อหาใหม่
              </Button>
            </div>

            <div className="space-y-4">
              {contentItems.map((item) => (
                <Card key={item.id} className={`border ${item.isActive ? "border-blue-200" : "border-gray-200"}`}>
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="font-bold">{item.title}</div>
                        <div className="text-sm text-gray-500">ประเภท: {getContentTypeName(item.type)}</div>
                        <div className="text-sm text-gray-500 mt-1">ตำแหน่ง: {item.position}</div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="flex items-center space-x-2">
                          <Switch
                            id={`active-${item.id}`}
                            checked={item.isActive}
                            onCheckedChange={() => toggleActive(item.id)}
                          />
                          <Label htmlFor={`active-${item.id}`} className="text-sm">
                            {item.isActive ? "เปิดใช้งาน" : "ปิดใช้งาน"}
                          </Label>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-between items-center mt-4">
                      <div className="flex space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => moveItem(item.id, "up")}
                          disabled={item.position === 1}
                        >
                          ↑
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => moveItem(item.id, "down")}
                          disabled={item.position === contentItems.length}
                        >
                          ↓
                        </Button>
                      </div>
                      <div className="flex space-x-2">
                        <Button variant="outline" size="sm" onClick={() => editItem(item)}>
                          แก้ไข
                        </Button>
                        <Button variant="destructive" size="sm" onClick={() => deleteItem(item.id)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="edit">
            {editingItem && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="title">หัวข้อ</Label>
                    <Input
                      id="title"
                      value={editingItem.title}
                      onChange={(e) => setEditingItem({ ...editingItem, title: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="type">ประเภทเนื้อหา</Label>
                    <Select
                      value={editingItem.type}
                      onValueChange={(value) => setEditingItem({ ...editingItem, type: value as ContentType })}
                    >
                      <SelectTrigger id="type">
                        <SelectValue placeholder="เลือกประเภทเนื้อหา" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="lottery-results">ผลหวยล่าสุด</SelectItem>
                        <SelectItem value="promotions">โปรโมชัน</SelectItem>
                        <SelectItem value="user-info">ข้อมูลผู้ใช้</SelectItem>
                        <SelectItem value="yeekee-rounds">รอบหวยจับยี่กี</SelectItem>
                        <SelectItem value="hot-numbers">เลขเด็ด</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="content">เนื้อหา</Label>
                  <Textarea
                    id="content"
                    value={editingItem.content}
                    onChange={(e) => setEditingItem({ ...editingItem, content: e.target.value })}
                    rows={4}
                  />
                </div>

                {(editingItem.type === "promotions" || editingItem.type === "hot-numbers") && (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="expiryDate">วันหมดอายุ</Label>
                      <Input
                        id="expiryDate"
                        type="date"
                        value={editingItem.expiryDate || ""}
                        onChange={(e) => setEditingItem({ ...editingItem, expiryDate: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="imageSrc">รูปภาพ</Label>
                      <div className="flex space-x-2">
                        <Input
                          id="imageSrc"
                          value={editingItem.imageSrc || ""}
                          onChange={(e) => setEditingItem({ ...editingItem, imageSrc: e.target.value })}
                          placeholder="URL รูปภาพ"
                        />
                        <Button variant="outline" size="icon">
                          <Upload className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex items-center space-x-2">
                  <Switch
                    id="isActive"
                    checked={editingItem.isActive}
                    onCheckedChange={(checked) => setEditingItem({ ...editingItem, isActive: checked })}
                  />
                  <Label htmlFor="isActive">เปิดใช้งาน</Label>
                </div>

                <div className="flex justify-end space-x-2 pt-4">
                  <Button variant="outline" onClick={() => setCurrentTab("list")}>
                    ยกเลิก
                  </Button>
                  <Button onClick={saveItem}>
                    <Save className="w-4 h-4 mr-2" />
                    บันทึก
                  </Button>
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="preview">
            <div className="space-y-4">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold">ตัวอย่างการแสดงผล</h3>
                <Button variant="outline" size="sm" onClick={() => setCurrentTab("list")}>
                  <RefreshCw className="w-4 h-4 mr-2" />
                  รีเฟรช
                </Button>
              </div>

              <div className="border border-dashed border-gray-300 rounded-lg p-4 bg-gray-50">
                <div className="text-center text-gray-500 py-8">
                  <Eye className="w-12 h-12 mx-auto mb-2 text-gray-400" />
                  <p>ตัวอย่างการแสดงผลจะปรากฏที่นี่</p>
                  <p className="text-sm">(ในการใช้งานจริง ส่วนนี้จะแสดงตัวอย่างการแสดงผลของเนื้อหาที่ปรับแต่งได้)</p>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}

// ฟังก์ชันสำหรับแปลงประเภทเนื้อหาเป็นชื่อที่แสดงผล
function getContentTypeName(type: ContentType): string {
  switch (type) {
    case "lottery-results":
      return "ผลหวยล่าสุด"
    case "promotions":
      return "โปรโมชัน"
    case "user-info":
      return "ข้อมูลผู้ใช้"
    case "yeekee-rounds":
      return "รอบหวยจับยี่กี"
    case "hot-numbers":
      return "เลขเด็ด"
    default:
      return "ไม่ระบุ"
  }
}
