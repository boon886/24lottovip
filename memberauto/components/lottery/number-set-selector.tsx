"use client"

import { useState, useEffect } from "react"
import { useMobile } from "@/hooks/use-mobile"
import { useTablet } from "@/hooks/use-tablet"
import { cn } from "@/lib/utils"
import { Calculator, ChevronLeft, ChevronRight } from "lucide-react"

type NumberSetType =
  | "2ตัวบน"
  | "2ตัวบนกลับ"
  | "2ตัวล่าง"
  | "2ตัวล่างกลับ"
  | "2ตัวบน/ล่าง"
  | "2ตัวบน/ล่างกลับ"
  | "3ตัวตรง"
  | "3ตัวโต๊ด"
  | "3ตัวกลับ"
  | "3ตัวตรง/โต๊ด"
  | "วิ่งบน"
  | "วิ่งล่าง"
  | "รูดหน้า"
  | "รูดหลัง"
  | "19ประตู"
  | "2ตัวเบิ้ล"
  | "2ตัวคู่"
  | "2ตัวคี่"
  | "2ตัวสูง"
  | "2ตัวต่ำ"
  | "สูง/ต่ำบน"
  | string; 

type DigitType = "3 ตัว" | "2 ตัว" | "วิ่ง"
type InputMode = "manual" | "preset"

// Payload for adding a bet
export interface BetPayload {
  type: NumberSetType;
  number: string;
  category: DigitType;
  amount: number;
  rate: number;
  label: string;
}

interface NumberSetSelectorProps {
  onSelectDigitType?: (type: DigitType) => void
  onSelectInputMode?: (mode: InputMode) => void
  onSelectNumberSet?: (set: NumberSetType) => void; // Keep for selecting set type
  onAddBet?: (bet: BetPayload) => void; // New prop for adding bet directly
  betAmount?: number; // Optional bet amount per number
  existingBets?: Array<{ type: string; number: string; category: string }>; // To check for existing bets
  initialDigitType?: DigitType;
}

export function NumberSetSelector({ 
  onSelectDigitType, 
  onSelectInputMode,
  onSelectNumberSet,
  onAddBet,
  betAmount = 10, // Default bet amount if not provided
  existingBets = [],
  initialDigitType = "2 ตัว",
}: NumberSetSelectorProps) {
  const isMobile = useMobile()
  const isTablet = useTablet()

  const [selectedInputMode, setSelectedInputMode] = useState<InputMode>("preset")
  const [selectedDigitType, setSelectedDigitType] = useState<DigitType>(initialDigitType)
  const [selectedNumberSet, setSelectedNumberSet] = useState<NumberSetType>("2ตัวบน")
  // Removed: const [selectedNumbers, setSelectedNumbers] = useState<string[]>([])

  useEffect(() => {
    setSelectedDigitType(initialDigitType);
  }, [initialDigitType]);

  const [isPopularOpen, setIsPopularOpen] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 100

  const generateAllNumbers = () => {
    switch (selectedDigitType) {
      case "2 ตัว":
        const twoDigitNumbers = []
        for (let i = 0; i <= 99; i++) {
          twoDigitNumbers.push(i.toString().padStart(2, "0"))
        }
        return twoDigitNumbers
      case "3 ตัว":
        const threeDigitNumbers = []
        for (let i = 0; i <= 999; i++) {
          threeDigitNumbers.push(i.toString().padStart(3, "0"))
        }
        return threeDigitNumbers
      case "วิ่ง":
        const runningNumbers = []
        for (let i = 0; i <= 9; i++) {
          runningNumbers.push(i.toString())
        }
        return runningNumbers
      default:
        const defaultNumbers = []
        for (let i = 0; i <= 99; i++) {
          defaultNumbers.push(i.toString().padStart(2, "0"))
        }
        return defaultNumbers
    }
  }

  const allNumbers = generateAllNumbers()
  const totalPages = Math.ceil(allNumbers.length / itemsPerPage)

  const getCurrentPageNumbers = () => {
    const startIndex = (currentPage - 1) * itemsPerPage
    const endIndex = Math.min(startIndex + itemsPerPage, allNumbers.length)
    return allNumbers.slice(startIndex, endIndex)
  }

  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page)
    }
  }

  const goToPreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1)
    }
  }

  const goToNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1)
    }
  }

  const specialSets = [
    { type: "รูดหน้า" as NumberSetType, label: "รูดหน้า", payout: 3 },
    { type: "รูดหลัง" as NumberSetType, label: "รูดหลัง", payout: 3 },
    { type: "19ประตู" as NumberSetType, label: "19 ประตู", payout: 4 },
    { type: "2ตัวเบิ้ล" as NumberSetType, label: "2 ตัวเบิ้ล", payout: 65 },
    { type: "2ตัวคู่" as NumberSetType, label: "2 ตัวคู่", payout: 65 },
    { type: "2ตัวคี่" as NumberSetType, label: "2 ตัวคี่", payout: 65 },
    { type: "2ตัวสูง" as NumberSetType, label: "2 ตัวสูง", payout: 65 },
    { type: "2ตัวต่ำ" as NumberSetType, label: "2 ตัวต่ำ", payout: 65 }
  ]

  const numberSets: Record<DigitType, { type: NumberSetType; label: string; payout: number; description?: string }[]> =
    {
      "3 ตัว": [
        { type: "3ตัวตรง", label: "3 ตัวตรง", payout: 500, description: "แทงเลข 3 ตัวตรงตามลำดับ" },
        { type: "3ตัวโต๊ด", label: "3 ตัวโต๊ด", payout: 100, description: "แทงเลข 3 ตัวไม่เรียงลำดับ" },
        { type: "3ตัวกลับ", label: "3 ตัวกลับ", payout: 500, description: "แทงเลข 3 ตัวและกลับเลขทุกตำแหน่ง" },
        { type: "3ตัวตรง/โต๊ด", label: "3 ตรงโต๊ด", payout: 100, description: "แทงเลข 3 ตัวทั้งแบบตรงและโต๊ด" },
      ],
      "2 ตัว": [
        { type: "2ตัวบน", label: "2 ตัวบน", payout: 65, description: "แทงเลข 2 ตัวบน" },
        { type: "2ตัวล่าง", label: "2 ตัวล่าง", payout: 65, description: "แทงเลข 2 ตัวล่าง" },
        { type: "2ตัวบน/ล่าง", label: "2 ตัวบน/ล่าง", payout: 65, description: "แทงเลข 2 ตัวทั้งบนและล่าง" },
        { type: "2ตัวบนกลับ", label: "2 ตัวบนกลับ", payout: 65, description: "แทงเลข 2 ตัวบนและกลับเลข" },
        { type: "2ตัวล่างกลับ", label: "2ตัวล่างกลับ", payout: 65, description: "แทงเลข 2 ตัวล่างและกลับเลข" },
        { type: "2ตัวบน/ล่างกลับ", label: "2 ตัว บลก.", payout: 65, description: "แทงเลข 2 ตัวทั้งบนและล่างพร้อมกลับเลข" },
      ],
      วิ่ง: [
        { type: "วิ่งบน", label: "วิ่งบน", payout: 3, description: "แทงเลขตัวเดียวที่จะออกในตำแหน่งใดก็ได้ของเลขบน" },
        { type: "วิ่งล่าง", label: "วิ่งล่าง", payout: 4, description: "แทงเลขตัวเดียวที่จะออกในตำแหน่งใดก็ได้ของเลขล่าง" },
      ],
    }

  const handleInputModeChange = (mode: InputMode) => {
    setSelectedInputMode(mode)
    if (onSelectInputMode) {
      onSelectInputMode(mode)
    }
  }

  const handleDigitTypeChange = (type: DigitType) => {
    setSelectedDigitType(type)
    setCurrentPage(1) 

      if (numberSets[type] && numberSets[type].length > 0) {
        const newSet = numberSets[type][0].type;
        setSelectedNumberSet(newSet);
        if (onSelectNumberSet) { // Notify parent of the change in primary set type
          onSelectNumberSet(newSet);
      }
    }

    if (onSelectDigitType) {
      onSelectDigitType(type)
    }
  }

  const handleNumberSetChange = (set: NumberSetType) => {
    setSelectedNumberSet(set)
    if (onSelectNumberSet) { // Notify parent of the change in specific set type
      onSelectNumberSet(set)
    }
    // No automatic bet addition here. Bet addition happens on number grid click.
  }

  const handleSpecialSetChange = (set: NumberSetType) => { // Payout not needed here anymore
    // For special sets like "รูดหน้า", "19ประตู"
    // We set the NumberSetType. The actual number generation/selection for these
    // is not handled by clicking the number grid directly in this component.
    // These might require different input methods or are conceptual sets.
    
    // ยกเลิกการเลือกปุ่มก่อนหน้า และเลือกปุ่มใหม่
    setSelectedNumberSet(set);
    
    // Switch to manual input mode for special sets
    if (onSelectInputMode) {
      onSelectInputMode("manual");
    }
    
    // จำเป็นต้องส่งต่อไปให้ parent component เพื่ออัพเดทสถานะของปุ่ม
    if (onSelectNumberSet) {
      onSelectNumberSet(set);
    }
  }

  const togglePopularMenu = () => {
    setIsPopularOpen(!isPopularOpen)
  }

  // Helper function to map Thai type to English type for consistency
  const mapThaiTypeToEnglish = (thaiType: NumberSetType): string => {
    switch (thaiType) {
      case "2ตัวบน": return "2-digit-top";
      case "2ตัวล่าง": return "2-digit-under";
      case "2ตัวบนกลับ": return "2-digit-top-reverse";
      case "2ตัวล่างกลับ": return "2-digit-under-reverse";
      case "2ตัวบน/ล่าง": return "2-digit-top-under";
      case "2ตัวบน/ล่างกลับ": return "2-digit-top-under-reverse";
      case "3ตัวตรง": return "3-digit-top";
      case "3ตัวโต๊ด": return "3-digit-tod";
      case "3ตัวกลับ": return "3-digit-reverse"; // Map to generic reverse for 3-digit
      case "3ตัวตรง/โต๊ด": return "3-digit-top-tod";
      case "วิ่งบน": return "run-top";
      case "วิ่งล่าง": return "run-under";
      // For special sets that might be passed directly
      case "รูดหน้า": return "front-run"; // Assuming front-run is the English equivalent
      case "รูดหลัง": return "back-run";  // Assuming back-run is the English equivalent
      case "19ประตู": return "19-door"; 
      // Add more mappings if other Thai types are used in specialSets that need mapping
      // For types already in English or not needing mapping, return as is
      default:
        // If the type is already in the format like "2-digit-top", return it
        if (typeof thaiType === 'string' && (thaiType.includes('-digit-') || thaiType.includes('run-') || thaiType === '19-door')) {
          return thaiType;
        }
        // Fallback for other cases, though ideally all types passed to `add` should be mapped
        return thaiType as string; 
    }
  };

  const handleNumberSelect = (number: string) => {
    // รองรับ logic การแทงตามประเภทชุดที่เลือก
    if (!onAddBet || (selectedInputMode !== "manual" && selectedInputMode !== "preset")) {
      console.warn("onAddBet prop ไม่ถูกต้อง");
      return;
    }
    
    // helper สำหรับเพิ่ม bet
    const add = (type: NumberSetType, num: string) => {
      const info = numberSets[selectedDigitType]?.find(ns => ns.type === type) ||
                   specialSets.find(ss => ss.type === type);
      if (!info) return;
      
      const englishType = mapThaiTypeToEnglish(type);
      
      const payload: BetPayload = {
        type: englishType, // Use mapped English type
        number: num,
        category: selectedDigitType,
        amount: betAmount,
        rate: info.payout,
        label: `${info.label} - ${num}`
      };
      
      const exists = existingBets.some(eb => eb.type === type && eb.number === num && eb.category === selectedDigitType);
      if (!exists) {
        onAddBet(payload);
      }
    };

    // helper สำหรับสร้าง 2 ตัวกลับ (เช่น 23 กลับได้ 32)
    const rev2 = (num: string) => num[0] === num[1] ? [num] : [num, num[1] + num[0]];

    // helper สำหรับสร้าง permutation สำหรับ 3 ตัวโต๊ด
    const perm3 = (num: string) => {
      if (num.length !== 3) return [num];
      
      const perm = (arr: string[], m: string[] = []) => {
        if (arr.length === 0) {
          return [m.join('')];
        }
        
        let result: string[] = [];
        for (let i = 0; i < arr.length; i++) {
          let curr = arr.slice();
          let next = curr.splice(i, 1);
          result = result.concat(perm(curr, m.concat(next)));
        }
        return result;
      };
      
      // หาค่า unique permutations
      const allPerms = perm(num.split(''));
      return [...new Set(allPerms)];
    };

    // ตรวจสอบว่าเป็นการเลือกเลขในโหมดใด
    if (selectedInputMode === "manual") {
      if (selectedNumberSet === "3ตัวตรง") {
        add("3ตัวตรง", number);
      } else if (selectedNumberSet === "3ตัวโต๊ด") {
        add("3ตัวโต๊ด", number);
      } else if (selectedNumberSet === "3ตัวกลับ") {
        // 3 ตัวกลับ (จำนวน = 6 ตัว เช่น 123 จะได้ 123, 132, 213, 231, 312, 321)
        // แสดงที่ 3 ตัวตรง
        if (number.length === 3) {
          for (const n of perm3(number)) {
              add("3ตัวตรง", n); // เปลี่ยนเป็น 3ตัวตรง แทนที่จะเป็น 3ตัวกลับ
          }
        }
      } else if (selectedNumberSet === "3ตัวตรง/โต๊ด") {
        // 3 ตรงโต๊ด (เลข 3 ตัวแบบตรง + แบบโต๊ด)
        add("3ตัวตรง", number);
        add("3ตัวโต๊ด", number);
      } else if (selectedNumberSet === "2ตัวบน") {
        add("2ตัวบน", number);
      } else if (selectedNumberSet === "2ตัวล่าง") {
        add("2ตัวล่าง", number);
      } else if (selectedNumberSet === "2ตัวบนกลับ") {
        // 2 ตัวบนกลับ (เช่น 23 จะได้ 23, 32)
        for (const n of rev2(number)) {
          add("2ตัวบน", n);
        }
      } else if (selectedNumberSet === "2ตัวล่างกลับ") {
        // 2 ตัวล่างกลับ (เช่น 23 จะได้ 23, 32)
        for (const n of rev2(number)) {
          add("2ตัวล่าง", n);
        }
      } else if (selectedNumberSet === "2ตัวบน/ล่าง") {
        // 2 ตัวบน/ล่าง (เลข 2 ตัวแทงทั้งบนและล่าง - ต้องเพิ่มล่างเสมอ)
        add("2ตัวบน", number);
        add("2ตัวล่าง", number); // เพิ่ม 2 ตัวล่างเสมอ
      } else if (selectedNumberSet === "2ตัวบน/ล่างกลับ") {
        // 2 ตัวบน/ล่างกลับ (ทั้งบนและล่าง แบบกลับ)
        for (const n of rev2(number)) {
          add("2ตัวบน", n);
          add("2ตัวล่าง", n);
        }
      } else if (selectedNumberSet === "วิ่งบน") {
        add("วิ่งบน", number);
      } else if (selectedNumberSet === "วิ่งล่าง") {
        add("วิ่งล่าง", number);
      } else if (selectedNumberSet === "รูดหน้า") {
        add("รูดหน้า", number);
      } else if (selectedNumberSet === "รูดหลัง") {
        add("รูดหลัง", number);
      } else if (selectedNumberSet === "19ประตู") {
        add("19ประตู", number);
      } else if (selectedNumberSet === "2ตัวเบิ้ล") {
        // 2 ตัวเบิ้ล (เลข 2 ตัวซ้ำกัน เช่น 00, 11, 22, ...)
        add("2ตัวบน", number);
      } else if (selectedNumberSet === "2ตัวคู่") {
        // 2 ตัวคู่ (เลข 2 ตัวที่เป็นเลขคู่ทั้งคู่)
        add("2ตัวบน", number);
      } else if (selectedNumberSet === "2ตัวคี่") {
        // 2 ตัวคี่ (เลข 2 ตัวที่เป็นเลขคี่ทั้งคู่)
        add("2ตัวบน", number);
      } else if (selectedNumberSet === "2ตัวสูง") {
        // 2 ตัวสูง (เลข 2 ตัวที่มีค่า >= 50)
        add("2ตัวบน", number);
      } else if (selectedNumberSet === "2ตัวต่ำ") {
        // 2 ตัวต่ำ (เลข 2 ตัวที่มีค่า < 50)
        add("2ตัวบน", number);
      }
          } else if (selectedInputMode === "preset") {
      // ในโหมด preset เราจะเพิ่มตัวเลขตามที่เลือกทันที
      if (selectedDigitType === "3 ตัว") {
        // ตรวจสอบประเภทย่อยของ 3 ตัว
        if (selectedNumberSet === "3ตัวตรง") {
          add("3ตัวตรง", number);
        } else if (selectedNumberSet === "3ตัวโต๊ด") {
          add("3ตัวโต๊ด", number);
        } else if (selectedNumberSet === "3ตัวกลับ") {
          // 3 ตัวกลับ (เพิ่มทุกการสลับตำแหน่ง)
          for (const n of perm3(number)) {
              add("3ตัวตรง", n); // แสดงที่ 3 ตัวตรง
          }
        } else if (selectedNumberSet === "3ตัวตรง/โต๊ด") {
          add("3ตัวตรง", number);
          add("3ตัวโต๊ด", number);
        } else {
            add("3ตัวตรง", number);
        }
      } else if (selectedDigitType === "2 ตัว") {
        // ตรวจสอบประเภทย่อยของ 2 ตัว
        if (selectedNumberSet === "2ตัวบน") {
          add("2ตัวบน", number);
        } else if (selectedNumberSet === "2ตัวล่าง") {
          add("2ตัวล่าง", number);
        } else if (selectedNumberSet === "2ตัวบนกลับ") {
          // 2 ตัวบนกลับ (เช่น 23 จะได้ 23, 32)
          for (const n of rev2(number)) {
            add("2ตัวบน", n);
          }
        } else if (selectedNumberSet === "2ตัวล่างกลับ") {
          // 2 ตัวล่างกลับ (เช่น 23 จะได้ 23, 32)
          for (const n of rev2(number)) {
            add("2ตัวล่าง", n);
          }
        } else if (selectedNumberSet === "2ตัวบน/ล่าง") {
          // 2 ตัวบน/ล่าง (เลข 2 ตัวแทงทั้งบนและล่าง - ต้องเพิ่มล่างเสมอ)
          add("2ตัวบน", number);
          add("2ตัวล่าง", number); // เพิ่ม 2 ตัวล่างเสมอ
        } else if (selectedNumberSet === "2ตัวบน/ล่างกลับ") {
          // 2 ตัวบน/ล่างกลับ (ทั้งบนและล่าง แบบกลับ)
          for (const n of rev2(number)) {
            add("2ตัวบน", n);
            add("2ตัวล่าง", n);
          }
        } else {
          add("2ตัวบน", number);
        }
      } else if (selectedDigitType === "วิ่ง") {
        if (selectedNumberSet === "วิ่งบน") {
          add("วิ่งบน", number);
        } else if (selectedNumberSet === "วิ่งล่าง") {
          add("วิ่งล่าง", number);
        } else {
          add("วิ่งบน", number);
        }
      }
    }
  }

  // Removed: clearSelectedNumbers function

  useEffect(() => {
    // Removed: setSelectedNumbers([])
    setCurrentPage(1)
  }, [selectedDigitType])

  const getGridColumns = () => {
    if (isMobile) {
      return selectedDigitType === "วิ่ง" ? "grid-cols-5" : "grid-cols-4"
    }
    if (isTablet) {
      return selectedDigitType === "วิ่ง" ? "grid-cols-10" : "grid-cols-6"
    }
    return selectedDigitType === "3 ตัว" ? "grid-cols-10" : selectedDigitType === "2 ตัว" ? "grid-cols-10" : "grid-cols-10"
  }

  const isNumberSelected = (number: string) => {
    const englishType = mapThaiTypeToEnglish(selectedNumberSet);
  
    // For composite types, check underlying types
    if (selectedNumberSet === "3ตัวตรง/โต๊ด") {
      return existingBets.some(b => b.number === number && (b.type === "3-digit-top" || b.type === "3-digit-tod"));
    }
    if (selectedNumberSet === "2ตัวบน/ล่าง") {
      return existingBets.some(b => b.number === number && (b.type === "2-digit-top" || b.type === "2-digit-under"));
    }
    if (selectedNumberSet === "2ตัวบน/ล่างกลับ") {
      const reversed = number[0] === number[1] ? [number] : [number, number[1] + number[0]];
      return reversed.every(num => 
        existingBets.some(b => b.number === num && (b.type === "2-digit-top" || b.type === "2-digit-under"))
      );
    }
    if (selectedNumberSet === "3ตัวกลับ") {
      // Since "3ตัวกลับ" adds as "3ตัวตรง", we check against that type
      return existingBets.some(b => b.number === number && b.type === "3-digit-top");
    }
    if (selectedNumberSet === "2ตัวบนกลับ") {
      return existingBets.some(b => b.number === number && b.type === "2-digit-top");
    }
     if (selectedNumberSet === "2ตัวล่างกลับ") {
      return existingBets.some(b => b.number === number && b.type === "2-digit-under");
    }


    // For simple types, check directly
    return existingBets.some(
      b => b.number === number && b.type === englishType
    );
  };
  
  const numberButtons = getCurrentPageNumbers()
  const renderPaginationButtons = () => {
    if (totalPages <= 1) return null
    const buttons = []
    buttons.push(
      <button key="prev" onClick={goToPreviousPage} disabled={currentPage === 1} className={`flex items-center justify-center p-1 rounded-md ${ currentPage === 1 ? "text-gray-400 cursor-not-allowed" : "text-blue-600 hover:bg-blue-50" }`}>
        <ChevronLeft className="h-3 w-3" />
      </button>,
    )
    // ลดจำนวนปุ่มที่แสดงบนมือถือ
    const maxVisibleButtons = 3 // ปรับให้แสดงน้อยลงเพื่อให้เหมาะกับมือถือ
    let startPage = Math.max(1, currentPage - Math.floor(maxVisibleButtons / 2))
    const endPage = Math.min(totalPages, startPage + maxVisibleButtons - 1)
    if (endPage - startPage + 1 < maxVisibleButtons) {
      startPage = Math.max(1, endPage - maxVisibleButtons + 1)
    }
    if (startPage > 1) {
      buttons.push( <button key="1" onClick={() => goToPage(1)} className="w-6 h-6 text-xs rounded-md text-blue-600 hover:bg-blue-50 flex items-center justify-center">1</button>,)
      if (startPage > 2) {
        buttons.push(<span key="ellipsis1" className="w-4 text-xs text-center">...</span>,)
      }
    }
    for (let i = startPage; i <= endPage; i++) {
      buttons.push(
        <button
          key={i}
          onClick={() => goToPage(i)}
          className={`w-6 h-6 text-xs rounded-md flex items-center justify-center ${ i === currentPage ? "bg-blue-500 text-white" : "text-blue-600 hover:bg-blue-50" }`}>
          {i}
        </button>,)
    }
    if (endPage < totalPages) {
      if (endPage < totalPages - 1) {
        buttons.push(<span key="ellipsis2" className="w-4 text-xs text-center">...</span>,)
      }
      buttons.push(<button key={totalPages} onClick={() => goToPage(totalPages)} className="w-6 h-6 text-xs rounded-md text-blue-600 hover:bg-blue-50 flex items-center justify-center">{totalPages}</button>,)
    }
    buttons.push(
      <button key="next" onClick={goToNextPage} disabled={currentPage === totalPages} className={`flex items-center justify-center p-1 rounded-md ${ currentPage === totalPages ? "text-gray-400 cursor-not-allowed" : "text-blue-600 hover:bg-blue-50" }`}>
        <ChevronRight className="h-3 w-3" />
      </button>,
    )
    return buttons
  }

  return (
    <div className="w-full space-y-3">
      {/* Input Mode Selection */}
      <div className="grid grid-cols-2 gap-3 mb-5">
        <button
          onClick={() => handleInputModeChange("manual")}
          className={cn(
            "inline-flex items-center justify-center whitespace-nowrap rounded-lg text-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 px-3 py-3 h-14 md:h-12 shadow-sm active:scale-95",
            selectedInputMode === "manual"
              ? "font-bold bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white border border-blue-400"
              : "font-medium bg-white border border-blue-200 text-blue-600 hover:bg-blue-50",
          )}
        >
          <div className="flex flex-col md:flex-row items-center justify-center w-full">
            <span className="bg-white/20 rounded-full p-1.5 mb-1 md:mb-0 md:mr-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cn("h-4 w-4", selectedInputMode === "manual" ? "text-white" : "text-blue-500")}>
                <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"></path>
              </svg>
            </span>
            <span>กดเลือกเอง</span>
          </div>
        </button>
        <button
          onClick={() => handleInputModeChange("preset")}
          className={cn(
            "inline-flex items-center justify-center whitespace-nowrap rounded-lg text-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 px-3 py-3 h-14 md:h-12 shadow-sm active:scale-95",
            selectedInputMode === "preset"
              ? "font-bold bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white border border-blue-400"
              : "font-medium bg-white border border-blue-200 text-blue-600 hover:bg-blue-50",
          )}
        >
          <div className="flex flex-col md:flex-row items-center justify-center w-full">
            <span className="bg-white/20 rounded-full p-1.5 mb-1 md:mb-0 md:mr-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cn("h-4 w-4", selectedInputMode === "preset" ? "text-white" : "text-blue-500")}>
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                <line x1="3" y1="9" x2="21" y2="9"></line><line x1="3" y1="15" x2="21" y2="15"></line>
                <line x1="9" y1="3" x2="9" y2="21"></line><line x1="15" y1="3" x2="15" y2="21"></line>
              </svg>
            </span>
            <span>ชุดตัวเลข</span>
          </div>
        </button>
      </div>

      {/* Digit Type Selection */}
      <div className="grid grid-cols-3 gap-2 mb-4">
        {(["3 ตัว", "2 ตัว", "วิ่ง"] as const).map((type) => (
          <button
            key={type}
            onClick={() => handleDigitTypeChange(type)}
            className={cn(
              "px-3 py-2 h-12 text-sm md:text-base font-medium rounded-lg shadow-sm transition-all duration-200 active:scale-95",
              selectedDigitType === type
                ? "bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 border border-blue-400 text-white shadow-md"
                : "bg-white hover:bg-blue-50 text-blue-800 border border-blue-300 hover:border-blue-400 hover:shadow-md",
            )}
          >
            {type}
          </button>
        ))}
      </div>

      {/* Number Set Selection (based on DigitType) */}
      {numberSets[selectedDigitType] && numberSets[selectedDigitType].length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 mb-6">
          {numberSets[selectedDigitType].map(({ type, label, payout }) => (
            <button
              key={type}
              onClick={() => handleNumberSetChange(type)}
              className={cn(
                "whitespace-nowrap ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 inline-flex flex-col items-center rounded-lg text-sm font-medium h-auto min-h-[3rem] justify-center px-2 py-1.5 shadow-sm transition-all duration-200 active:scale-95 border",
                selectedNumberSet === type
                  ? "bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white border-blue-400 shadow-md"
                  : "bg-white hover:bg-blue-50 text-blue-800 border-blue-300 hover:border-blue-400 hover:shadow-md",
              )}
            >
              <div className="flex flex-col items-center">
                <span className="text-center whitespace-normal">{label}</span>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Collapsible Popular/Special Sets Menu ("ตัวช่วยคีย์เลข") */}
      {selectedInputMode === "preset" && selectedDigitType === "2 ตัว" && !["2ตัวบนกลับ", "2ตัวล่างกลับ", "2ตัวบน/ล่างกลับ"].includes(selectedNumberSet) && (
        <div className="flex justify-center mb-5">
          <button
            className="w-full sm:w-auto py-2 px-3 rounded-lg text-center font-medium bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-md hover:from-blue-600 hover:to-blue-700 transition-all duration-200 flex items-center justify-center space-x-1 border border-blue-400 active:scale-95"
            onClick={togglePopularMenu}
          >
            <Calculator className="h-4 w-4 text-white" />
            <span className="text-xs">ตัวช่วยคีย์เลข</span>
            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`transition-transform ${isPopularOpen ? "rotate-180" : ""} text-white`}>
              <polyline points="6 9 12 15 18 9"></polyline>
            </svg>
          </button>
        </div>
      )}

      {selectedInputMode === "preset" && isPopularOpen && selectedDigitType === "2 ตัว" && !["2ตัวบนกลับ", "2ตัวล่างกลับ", "2ตัวบน/ล่างกลับ"].includes(selectedNumberSet) && (
        <div className="mb-6 p-4 border border-blue-300 rounded-lg bg-gradient-to-br from-blue-50 to-blue-100 grid grid-cols-2 gap-3 shadow-sm">
          {specialSets
            .filter(({ type }) => {
              // แสดงปุ่ม "รูดหน้า" และ "รูดหลัง" เฉพาะเมื่อเลือก 2 ตัวบน, 2 ตัวล่าง หรือ 2 ตัวบน/ล่าง
              if ((type === "รูดหน้า" || type === "รูดหลัง") && 
                  !["2ตัวบน", "2ตัวล่าง", "2ตัวบน/ล่าง"].includes(selectedNumberSet)) {
                return false;
              }
              return true;
            })
            .map(({ type, label }) => (
              <button
                key={type}
                onClick={() => {
                  handleSpecialSetChange(type)
                  setIsPopularOpen(false)
                }}
                className={cn(
                  "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border px-4 py-2 font-medium h-14 md:h-12 active:scale-95 transition-transform shadow-sm",
                  selectedNumberSet === type || (type === "รูดหน้า" && selectedNumberSet === "front-run") || 
                  (type === "รูดหลัง" && selectedNumberSet === "back-run") || 
                  (type === "19ประตู" && (selectedNumberSet === "19-door" || selectedNumberSet === "19-door-under" || selectedNumberSet === "19-door-both"))
                    ? "bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white border-blue-400 shadow-md"
                    : "bg-white text-blue-700 border-blue-300 hover:border-blue-400 hover:bg-blue-100 hover:shadow-md"
                )}
              >
                {label}
              </button>
            ))}
        </div>
      )}

      {/* Current Page Info (for 3-digit numbers) */}
      {selectedDigitType === "3 ตัว" && totalPages > 0 && (
        <div className="flex justify-between items-center mb-2 text-sm text-gray-500">
          <span> แสดง {(currentPage - 1) * itemsPerPage + 1}-{Math.min(currentPage * itemsPerPage, allNumbers.length)} จาก {allNumbers.length} ตัวเลข </span>
          <span> หน้า {currentPage} จาก {totalPages} </span>
        </div>
      )}

      {/* Number Grid */}
      {/* Show number grid for all digit types */}
        <div className={`grid ${getGridColumns()} gap-1.5 mb-4`}>
          {numberButtons.map((number) => {
            const isSelected = isNumberSelected(number);
            return (
            <button
              key={number}
              onClick={() => handleNumberSelect(number)}
              className={cn(
                "py-2.5 px-1 text-center border rounded-md transition-all duration-150 font-medium",
                  isSelected
                  ? "bg-gradient-to-r from-blue-500 to-blue-600 text-white border-blue-400 shadow-md"
                  : "bg-white text-blue-600 border-blue-300 hover:bg-blue-50 hover:shadow-sm hover:border-blue-400",
              )}
            >
              {number}
            </button>
            );
          })}
        </div>

      {/* Pagination (for 3-digit numbers) */}
      {selectedDigitType === "3 ตัว" && totalPages > 1 && (
        <div className="flex justify-center items-center space-x-1 mt-4 mb-2 max-w-full overflow-x-auto px-2 py-1.5 bg-blue-50 rounded-lg border border-blue-100">{renderPaginationButtons()}</div>
      )}
    </div>
  )
}
