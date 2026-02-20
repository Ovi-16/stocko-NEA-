import { FormControl, MenuItem, Select } from "@mui/material";//import necessary material UI components
//below is the layout of the selector in the Purchase section that allows you to select between Quantity of shares or USD
export default function PurchaseMoneyOrSharesSelect({value,onChange}) {
    return (
        <FormControl variant="standard" sx={{ m: 1, minWidth: 80 }}>
        <Select value={value} onChange={onChange} sx={{
            '&.MuiInputBase-root:before': {
                border: 'none'
            },
            
        }}>
          <MenuItem value="USD">USD</MenuItem>
          <MenuItem value="QuantityOfShares">QuantityOfShares</MenuItem>
        </Select>
      </FormControl>
    )
}