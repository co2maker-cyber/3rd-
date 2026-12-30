struct Point { int x; int y; };
struct Box { Point a, b; char name[8]; long area() { return (long)(b.x - a.x) * (b.y - a.y); } };
Box boxes[2] = { { {0, 0}, {300, 200}, "big" }, { {1, 1}, {4, 5}, "small" } };
enum Mode { OFF, SLOW = 5, FAST };
enum class Dir : byte { L_, R_ = 3, U_ };
typedef struct { byte r, g, b; } Color;
typedef void (*Act)(int);
void swapInt(int &a, int &b) { int t = a; a = b; b = t; }
void addP(Point *p, int d) { p->x += d; (*p).y -= d; }
Point mk(int a, int b) { Point p; p.x = a; p.y = b; return p; }
int sum(const int *a, int n) { int s = 0; for (int i = 0; i < n; i++) s += a[i]; return s; }
void fill(byte buf[], byte n) { while (n--) buf[n] = n * 40; }
int f(int a) { return a + 1; }
int f(int a, int b) { return a * b; }
long f(float a) { return (long)(a * 10); }
void show(int v) { Serial.print('<'); Serial.print(v); Serial.println('>'); }
void twice(int v) { show(v * 2); }
Act acts[] = { show, twice };
int counter() { static int n = 10; return n++; }
int fact(int n) { return n <= 1 ? 1 : n * fact(n - 1); }
void setup() {
  Serial.begin(9600);
  Serial.println(boxes[0].area()); Serial.println(boxes[1].name);
  Box c = boxes[1]; c.name[0] = 'S'; c.b.x = 9; Serial.println(boxes[1].name); Serial.println(c.name); Serial.println(boxes[1].b.x);
  Point p = mk(3, 4), q; q = p; q.x = 50; addP(&q, 7); Serial.println(p.x); Serial.println(q.x); Serial.println(q.y);
  int a = 1, b = 2; swapInt(a, b); Serial.println(a); int ar[] = {5, 6, 7, 8}; swapInt(ar[0], ar[3]); Serial.println(ar[0]);
  Serial.println(sum(ar, 4)); Serial.println(sum(ar + 1, 2)); Serial.println(sum(&ar[2], 2));
  int *pt = ar; pt++; *pt = 99; Serial.println(ar[1]); Serial.println(*(pt + 1)); Serial.println(pt - ar); Serial.println(pt[1]); *pt++ = 4; Serial.println(ar[1]); Serial.println(*pt);
  byte bf[7]; fill(bf, sizeof(bf)); Serial.println(bf[6]); Serial.println(sizeof(boxes) / sizeof(boxes[0]));Serial.println(sizeof(Box));Serial.println(sizeof(long));
  Serial.println(f(3)); Serial.println(f(3, 4)); Serial.println(f(2.5f));
  for (byte i = 0; i < 2; i++) acts[i](i + 20);
  counter(); counter(); Serial.println(counter()); Serial.println(fact(7)); Serial.println(fact(8));
  Mode m = FAST; Serial.println(m); switch (m) { case OFF: Serial.println("off"); case FAST: Serial.println("fast"); case SLOW: Serial.println("slow"); break; default: Serial.println("?"); }
  Dir d = Dir::U_; if (d == Dir::U_) Serial.println((int)d);
  Color col = {255, 128, 0}; col.b -= 1; Serial.println(col.b);
  char s[] = "hello"; for (char *k = s; *k; k++) if (*k >= 'a') *k -= 32; Serial.println(s); Serial.println(sizeof(s));
  char t[20]; strcpy(t, s); strcat(t, "!"); Serial.println(t); Serial.println(strlen(t)); Serial.println(strcmp(t, "HELLO!") == 0);
  snprintf(t, sizeof(t), "%03d|%-4d|%x|%c|%s|%lu", 7, 42, 255, 'z', "ok", 70000UL); Serial.println(t);
  const char *names[] = {"zero", "one", "two"}; Serial.println(names[2]); Serial.println(names[1][1]); Serial.println(names[1] + 1);
  int g[2][3] = { {1, 2, 3}, {4, 5} }; Serial.println(g[1][2]); int tot = 0; for (int i = 0; i < 2; i++) for (int j = 0; j < 3; j++) { if (j == 1) continue; tot += g[i][j]; } Serial.println(tot);
  int i = 0; int z[4] = {0}; z[i++] = i; z[i++] += 5; Serial.println(z[1]); Serial.println(i); int e = (i = 7, i + 1); Serial.println(e);
  uint8_t pat = 0b10110000; for (int8_t k = 7; k >= 0; k--) Serial.print((pat >> k) & 1); Serial.println();
  int x = 5; { int x = 6; x++; Serial.println(x); } Serial.println(x);
  auto w = 3L * 100000; Serial.println(w); int arr2[] = {3, 1, 2}; for (int &v : arr2) v *= 2; for (int v : arr2) Serial.print(v); Serial.println();
  unsigned long last = 4294967290UL, now = 5; Serial.println(now - last); Serial.println(now - last >= 11);
  auto lam = [](int q) { return q * 3; }; Serial.println(lam(5));
}
void loop() {}
