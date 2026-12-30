#define LEDS 3
#define SQ(x) ((x) * (x))
#define DEBUG 1
#if DEBUG && LEDS > 2
#define LOG(m) Serial.println(m)
#else
#define LOG(m)
#endif
const int pins[LEDS] = {3, 5, 6};
const byte MAX = 10;
class Timer {
  public:
    Timer(unsigned long p) : Timer2(0), period(p), last(0), n(0) {}
    Timer() : Timer2(7) { period = 1; last = 0; n = 0; }
    bool tick(unsigned long now) { if (now - last >= period) { last = now; n++; return true; } return false; }
    int count() const { return n; }
    static int made;
    int Timer2;
  private:
    unsigned long period, last;
    int n;
};
int Timer::made = 4;
class Shape { public: Shape(int w) { this->w = w; } virtual int area() { return 0; } int width() { return w; } protected: int w; };
class Sqr : public Shape { public: Sqr(int w) : Shape(w) {} int area() override { return w * w; } void grow(); };
void Sqr::grow() { w += 2; }
struct Btn { byte pin; bool on = false; int cnt = 3; void hit() { on = !on; if (on) cnt++; } };
struct Node { int v; Node *next; };
Timer t1(100); Timer ts[2]; Btn btns[2]; Sqr sq1(5);
int divr(int a, int b, int &rem) { rem = a % b; return a / b; }
void chg(Btn b) { b.cnt = 100; } void chg2(Btn &b) { b.cnt = 100; }
int apply(int (*fn)(int), int v) { return fn(v); } int dbl(int v) { return v * 2; }
void setup() {
  Serial.begin(9600); LOG("log on"); Serial.println(SQ(2 + 1)); Serial.println(pins[LEDS - 1] * MAX);
  for (unsigned long n = 0; n < 1000; n += 30) t1.tick(n); Serial.println(t1.count()); Serial.println(ts[1].Timer2); Timer::made++; Serial.println(Timer::made);
  Shape *s = &sq1; Serial.println(s->area()); sq1.grow(); Serial.println(s->area()); Serial.println(sq1.width());
  btns[0].hit(); btns[0].hit(); btns[0].hit(); Serial.println(btns[0].cnt); Serial.println(btns[1].cnt); chg(btns[1]); Serial.println(btns[1].cnt); chg2(btns[1]); Serial.println(btns[1].cnt);
  int r; Serial.println(divr(17, 5, r)); Serial.println(r); Serial.println(apply(dbl, 21));
  Node a = {1, NULL}, b = {2, &a}; Node *p = &b; int k = 0; while (p != NULL) { k = k * 10 + p->v; p = p->next; } Serial.println(k);
  int v = 10; v -= 3 - 1; Serial.println(v); v = v > 5 && v < 9 || !v; Serial.println(v); v = 7; v <<= 2; v |= 3; v ^= 1; v >>= 1; v %= 10; Serial.println(v);
  do { v++; if (v == 8) break; } while (v < 20); Serial.println(v); long big = 123456789L; Serial.println((byte)(big >> 8)); Serial.println((int)big); Serial.println(big / 1000 % 100);
  float t = 23.456; Serial.println(t); Serial.println((int)(t * 10) / 10.0); int adc = 512; float volt = adc * 5.0 / 1023.0; Serial.println(volt); int mv = adc * 5000L / 1023; Serial.println(mv); int badmv = adc * 5000 / 1023; Serial.println(badmv);
  float ff = 0.1f + 0.2f; Serial.println(ff == 0.3f); Serial.println(1 / 3 * 3); Serial.println(1 / 3.0 * 3); char c = 200; Serial.println((int)c); Serial.println('a' + 1); Serial.println((char)('a' + 1)); Serial.println(-1 > 1U); Serial.println(sizeof(int)); Serial.println(sizeof(float)); Serial.println(sizeof(double)); Serial.println(sizeof(pins));
  uint16_t crc = 0xFFFF; const byte d[] = {1, 2, 3}; for (byte i = 0; i < 3; i++) { crc ^= d[i]; for (byte j = 0; j < 8; j++) crc = crc & 1 ? (crc >> 1) ^ 0xA001 : crc >> 1; } Serial.println(crc);
  uint32_t h = 2166136261UL; for (const char *q = "abc"; *q; ++q) { h ^= *q; h *= 16777619UL; } Serial.println(h);
}
void loop() {}
