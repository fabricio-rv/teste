// import React, { useState } from "react";
// import { DateRange } from "react-date-range";
// import { addMonths } from "date-fns";
// import "react-date-range/dist/styles.css";
// import "react-date-range/dist/theme/default.css";

// export default function PeriodFilter() {
//     const [open, setOpen] = useState(false);
//     const [range, setRange] = useState([
//         {
//             startDate: new Date(),
//             endDate: addMonths(new Date(), 1),
//             key: "selection",
//         },
//     ]);

//     return (
//         <div style={{ position: "relative" }}>
//             <button onClick={() => setOpen(!open)}>Filtrar por Período</button>

//             {open && (
//                 <div style={{ position: "absolute", zIndex: 100 }}>
//                     <DateRange
//                         editableDateInputs={true}
//                         onChange={(item) => setRange([item.selection])}
//                         moveRangeOnFirstSelection={false}
//                         ranges={range}
//                         months={2} // dois calendários lado a lado
//                         direction="horizontal"
//                         monthDisplayFormat="MMMM yyyy" // exibe "Agosto 2025"
//                     />
//                 </div>
//             )}
//         </div>
//     );
// }
