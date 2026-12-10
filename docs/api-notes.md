Assalam o Alaikum Daniyal,

Tum frontend ka kaam aaj se start kar do. Kal tak tumhein GitHub repo ka access bhi mil jayega, jahan tumhein apna code push karna hai.

Backend API (live):
Docs: https://aisa-api-dev.onrender.com/docs
Base URL: https://aisa-api-dev.onrender.com/api/v1

/docs mein kya hai: saari APIs ki list module-wise (auth, parties, items, sales, purchases, cash, reports, dashboard, wagaira). Har API ka input aur output structure, required fields, enum values aur example data. Kisi bhi API ko kholo, Try it out dabao, body pehle se bhari hui milegi, Execute karo aur asal response dekho. Page ke upar zaroori rules aur saare error codes likhe hain, unhein zaroor parh lena.

Zaroori points:

Paisa aur quantity hamesha string mein ("1250.00"), number nahi. Date YYYY-MM-DD.
List APIs ?page=&page_size=&search= leti hain aur {items, total, page, page_size} deti hain.
Error hamesha {"error": {"code", "message", "fields"}} mein aata hai. User ko message dikhao, logic code par banao.
Sale/purchase ka total khud calculate karke save mat karna. /sales/calculate aur /purchases/calculate use karo.
Edit karte waqt version wapas bhejna hai. Ghalat ho to 409 STALE_VERSION aata hai.
Kuch delete nahi hota. Cancel ke liye /cancel (reason ke saath), masters ke liye /deactivate.

Abhi yeh APIs live hain lekin stubs hain: yani sample data deti hain aur kuch save nahi karti (har response mein header X-AISA-Stub: true hota hai). Jaise jaise backend ke modules banenge, yahi URLs asal data dene lagenge.

Yeh structure final nahi hai. Development ke dauran change ho sakta hai. Main tumhein saath saath list deta rahoon ga ke kaun si APIs aur kaun sa structure final ho gaya hai. Har module shuru karne se pehle /docs ek dafa dobara check kar lena.

Auth / login: auth module ki APIs maujood hain (login, logout, me, change password). Lekin abhi koi bhi username/password se login ho jayega, kyunke asal login aur roles hum project ke aakhir mein (Phase 10) on karenge, taake development aur testing mein baar baar login na karna pare. Tum login screen aur token wala flow abhi poora bana lo: token save karo aur har request mein Authorization: Bearer <token> bhejo. Error screens test karne ke liye password wrong (401) aur locked (423) de kar dekh sakte ho. Baad mein sirf backend badlega, tumhara code nahi.

Note: free server 15 minute idle rahe to so jata hai, is liye pehli request mein 50 second tak lag sakte hain.

Koi bhi sawal ho to mujh se contact kar lena.

Deadline 30 December hai, lekin koshish karna ke 20 December tak khatam ho jaye. Aaj kal AI tools bohot hain; un ko use karo to kaam kaafi jaldi ho jata hai.

Shukriya!