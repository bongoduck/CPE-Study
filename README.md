# CPE Study

CPE56 (2027) 非官方純 C 備考平台，56 題。GitHub Pages 靜態部署，不需要 Node.js build 或付費伺服器。

## 功能
- 題號、題名、分類搜尋；收藏、進度及最近提交；手機/桌面響應式、深色模式、繼續練習、草稿及待複習篩選。採獨立的 CPE 備考工作桌設計。
- C 編輯器、草稿自動儲存、下載、原題範例輸入輸出、參考解答。
- 明確按下「提交範例驗證」才會將程式碼與範例輸入送往 Wandbox GCC C 編譯服務，save=false。無 API key。服務有用量限制且無 SLA，可能因 CORS/網路/供應商限制暫時不可用。
- 比對 stdout：統一 CRLF 並忽略結尾換行差異；保留其他空格、換行與大小寫。這不是 UVa 的官方判定。
- 正式評判請前往各題 VJudge／UVa。本站沒有隱藏測資、沒有自動同步 AC，不會將範例通過標示為 AC。
- 草稿、收藏、紀錄及主題保存在本瀏覽器 localStorage，不會跨裝置同步。無登入、無遙測。

## 題庫
資料從先前 CPE56 解題檔案匯入，保留 56 題的題號、摘要、參考程式、原題連結和已收錄的 Sample Input/Output；不包含自行編造的範例。此次在本機以 GCC -std=c99 -O2 -Wall -Wextra -lm 編譯全部參考解答並執行收錄的範例，56/56 輸出一致（忽略末尾換行）。未重新逐份核對原題 PDF，也未經 UVa 隱藏測資正式評判。
官方選集 https://cpe.mcu.edu.tw/cpelist.php

## 部署
Settings → Pages → Deploy from a branch → main / (root)。
網址 https://bongoduck.github.io/CPE-Study/
本地預覽：`python -m http.server 8000`，開啟 http://localhost:8000/ 。不要用 file:// 開啟，資料由 fetch 載入。
如需回滾，可使用 Git 歷史中的上一版 commit。

## 架構
index.html：語意化頁面殼；app.css：主題與響應式；app.js：路由、UI、狀態及編譯服務；problems.json：56 題資料。
正式商用公開評判仍需具備隔離、限流、監控的專用後端、合法測資、正式評判測試和跨瀏覽器驗收。
