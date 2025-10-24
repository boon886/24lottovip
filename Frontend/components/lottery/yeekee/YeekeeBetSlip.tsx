import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trash2 } from 'lucide-react';

interface Bet {
  id: string;
  type: string;
  number: string;
  amount: number;
}

interface YeekeeBetSlipProps {
  bets: Bet[];
  onRemoveBet: (id: string) => void;
  onSubmitBets: () => void;
  isRoundOpen: boolean;
}

const BET_TYPE_LABELS: { [key: string]: string } = {
  "3top": "3 ตัวบน",
  "3tod": "3 ตัวโต๊ด",
  "2top": "2 ตัวบน",
  "2bottom": "2 ตัวล่าง",
  "run-top": "วิ่งบน",
  "run-bottom": "วิ่งล่าง",
};

export function YeekeeBetSlip({ bets, onRemoveBet, onSubmitBets, isRoundOpen }: YeekeeBetSlipProps) {
  const totalAmount = bets.reduce((sum, bet) => sum + bet.amount, 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex justify-between items-center">
          <span>รายการแทง</span>
          <span className="text-sm text-muted-foreground">
            {bets.length} รายการ
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {bets.map((bet) => (
            <div
              key={bet.id}
              className="flex items-center justify-between p-2 rounded-lg bg-muted/50"
            >
              <div>
                <div className="font-medium">{BET_TYPE_LABELS[bet.type]}</div>
                <div className="text-2xl">{bet.number}</div>
              </div>
              <div className="flex items-center space-x-2">
                <div className="text-right">
                  <div className="text-sm text-muted-foreground">เดิมพัน</div>
                  <div>฿{bet.amount.toLocaleString()}</div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => onRemoveBet(bet.id)}
                  className="text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}

          {bets.length === 0 && (
            <div className="text-center text-muted-foreground py-8">
              ยังไม่มีรายการแทง
            </div>
          )}
        </div>
      </CardContent>
      {bets.length > 0 && (
        <CardFooter className="flex-col space-y-2">
          <div className="w-full flex justify-between items-center text-lg font-medium">
            <span>ยอดรวม</span>
            <span>฿{totalAmount.toLocaleString()}</span>
          </div>
          <Button
            className="w-full"
            size="lg"
            onClick={onSubmitBets}
            disabled={!isRoundOpen}
          >
            ยืนยันการแทง
          </Button>
        </CardFooter>
      )}
    </Card>
  );
} 