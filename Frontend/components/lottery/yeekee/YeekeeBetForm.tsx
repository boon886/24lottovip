import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ShoppingCart } from 'lucide-react';

interface Bet {
  type: string;
  number: string;
  amount: number;
}

interface YeekeeBetFormProps {
  onAddBet: (bet: Bet) => void;
  isRoundOpen: boolean;
}

const BET_TYPES = [
  { value: "3top", label: "3 ตัวบน", digits: 3 },
  { value: "3tod", label: "3 ตัวโต๊ด", digits: 3 },
  { value: "2top", label: "2 ตัวบน", digits: 2 },
  { value: "2bottom", label: "2 ตัวล่าง", digits: 2 },
  { value: "run-top", label: "วิ่งบน", digits: 1 },
  { value: "run-bottom", label: "วิ่งล่าง", digits: 1 },
];

export function YeekeeBetForm({ onAddBet, isRoundOpen }: YeekeeBetFormProps) {
  const [selectedType, setSelectedType] = useState(BET_TYPES[0]);
  const [number, setNumber] = useState("");
  const [amount, setAmount] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!number || !amount) return;

    onAddBet({
      type: selectedType.value,
      number,
      amount: Number(amount)
    });

    // Reset form
    setNumber("");
    setAmount("");
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>แทงหวย</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-3 gap-2">
            {BET_TYPES.map((type) => (
              <Button
                key={type.value}
                type="button"
                variant={selectedType.value === type.value ? "default" : "outline"}
                onClick={() => {
                  setSelectedType(type);
                  setNumber("");
                }}
                disabled={!isRoundOpen}
              >
                {type.label}
              </Button>
            ))}
          </div>

          <div className="space-y-2">
            <Input
              type="text"
              placeholder={`ใส่เลข ${selectedType.digits} ตัว`}
              value={number}
              onChange={(e) => {
                const val = e.target.value.replace(/\D/g, '');
                if (val.length <= selectedType.digits) {
                  setNumber(val);
                }
              }}
              disabled={!isRoundOpen}
              className="text-center text-2xl"
            />
            <Input
              type="number"
              placeholder="จำนวนเงิน"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              disabled={!isRoundOpen}
              min="1"
              className="text-center"
            />
          </div>

          <Button
            type="submit"
            className="w-full"
            disabled={!isRoundOpen || !number || !amount}
          >
            <ShoppingCart className="mr-2 h-4 w-4" />
            เพิ่มในตะกร้า
          </Button>
        </form>
      </CardContent>
    </Card>
  );
} 