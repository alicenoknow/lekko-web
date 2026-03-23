export default function PrivacyPolicyPage() {
    return (
        <div className='common-page-wrapper'>
            <div className='common-page-content'>
                <h1 className='common-page-title mb-8 text-center'>
                    Polityka prywatności
                </h1>

                <div className='space-y-6'>
                    <Section title='I. Administrator danych osobowych'>
                        <p className='text-sm'>
                            Administratorem danych osobowych zbieranych za
                            pośrednictwem serwisu internetowego
                            &quot;Lekkoatletawka&quot; dostępnego pod adresem
                            https://lekkoatletawka.eu/ (dalej:
                            &quot;Serwis&quot;) jest Filip Juza (dalej:
                            &quot;Administrator&quot;).
                        </p>
                        <p className='text-sm'>
                            Administrator dokłada szczególnej staranności w celu
                            ochrony interesów osób, których dane dotyczą, a w
                            szczególności zapewnia, że zbierane przez niego dane
                            są przetwarzane zgodnie z prawem, zbierane dla
                            oznaczonych, zgodnych z prawem celów i
                            niepoddawane dalszemu przetwarzaniu niezgodnemu z
                            tymi celami.
                        </p>
                    </Section>

                    <Section title='II. Cel i podstawa prawna przetwarzania danych'>
                        <p className='mb-3 text-sm'>
                            Dane osobowe Użytkowników są przetwarzane zgodnie z
                            Rozporządzeniem Parlamentu Europejskiego i Rady (UE)
                            2016/679 z dnia 27 kwietnia 2016 r. (RODO) oraz
                            ustawą o ochronie danych osobowych.
                        </p>

                        <SubSection title='Dane przetwarzane są w następujących celach:'>
                            <BulletList
                                items={[
                                    'Rejestracja i obsługa konta użytkownika w Serwisie – na podstawie art. 6 ust. 1 lit. b) RODO (wykonanie umowy / świadczenie usługi).',
                                    'Umożliwienie uczestnictwa w Typerze, zapisywanie odpowiedzi i naliczanie punktów – na podstawie art. 6 ust. 1 lit. b) RODO.',
                                    'Prezentowanie wyników i rankingów (w tym publiczne wyświetlanie nazwy użytkownika) – na podstawie art. 6 ust. 1 lit. b) RODO.',
                                    'Zapewnienie bezpieczeństwa i stabilności Serwisu, zapobieganie nadużyciom – na podstawie art. 6 ust. 1 lit. f) RODO (prawnie uzasadniony interes Administratora).',
                                    'Prowadzenie statystyk i analiz ruchu w Serwisie – na podstawie art. 6 ust. 1 lit. f) RODO.',
                                    'Wysyłanie wiadomości e-mail związanych z funkcjonowaniem konta (np. potwierdzenie rejestracji) – na podstawie art. 6 ust. 1 lit. b) RODO.',
                                ]}
                            />
                        </SubSection>
                    </Section>

                    <Section title='III. Zakres zbieranych danych'>
                        <SubSection title='Dane podawane dobrowolnie podczas rejestracji:'>
                            <BulletList
                                items={[
                                    'nazwa użytkownika,',
                                    'adres e-mail,',
                                    'hasło (przechowywane w formie zaszyfrowanej).',
                                ]}
                            />
                        </SubSection>

                        <SubSection title='Dane zbierane automatycznie podczas korzystania z Serwisu:'>
                            <BulletList
                                items={[
                                    'adres IP,',
                                    'typ i wersja przeglądarki internetowej,',
                                    'rozdzielczość ekranu,',
                                    'system operacyjny,',
                                    'język przeglądarki,',
                                    'przybliżona lokalizacja (na podstawie adresu IP),',
                                    'otwierane podstrony i czas spędzony na nich,',
                                    'strona odsyłająca (referer).',
                                ]}
                            />
                        </SubSection>

                        <SubSection title='Dane zbierane w ramach korzystania z Typera:'>
                            <BulletList
                                items={[
                                    'odpowiedzi udzielone na pytania w ramach Wydarzeń,',
                                    'uzyskane punkty,',
                                    'pozycja w rankingach.',
                                ]}
                            />
                        </SubSection>
                    </Section>

                    <Section title='IV. Okres przechowywania danych'>
                        <BulletList
                            items={[
                                'Dane związane z kontem użytkownika są przechowywane przez czas istnienia konta w Serwisie.',
                                'Po usunięciu konta dane identyfikacyjne (nazwa użytkownika, adres e-mail) zostają zanonimizowane.',
                                'Dane zbierane automatycznie (logi, statystyki) mogą być przechowywane przez okres niezbędny do realizacji celów statystycznych i zapewnienia bezpieczeństwa, nie dłużej niż 12 miesięcy.',
                                'Dane mogą być przechowywane dłużej, jeśli wynika to z obowiązujących przepisów prawa.',
                            ]}
                        />
                    </Section>

                    <Section title='V. Prawa użytkownika'>
                        <p className='mb-3 text-sm'>
                            Zgodnie z RODO, każdemu Użytkownikowi przysługują
                            następujące prawa:
                        </p>
                        <BulletList
                            items={[
                                'Prawo dostępu do swoich danych osobowych (art. 15 RODO) – Użytkownik może uzyskać informację o tym, jakie dane są przetwarzane i w jakim celu.',
                                'Prawo do sprostowania danych (art. 16 RODO) – Użytkownik może żądać poprawienia nieprawidłowych lub uzupełnienia niekompletnych danych.',
                                'Prawo do usunięcia danych (art. 17 RODO) – Użytkownik może żądać usunięcia swoich danych osobowych („prawo do bycia zapomnianym"). Usunięcie konta w Serwisie realizuje to prawo.',
                                'Prawo do ograniczenia przetwarzania (art. 18 RODO) – Użytkownik może żądać ograniczenia przetwarzania danych w określonych sytuacjach.',
                                'Prawo do przenoszenia danych (art. 20 RODO) – Użytkownik może żądać otrzymania swoich danych w ustrukturyzowanym formacie.',
                                'Prawo do sprzeciwu (art. 21 RODO) – Użytkownik może wnieść sprzeciw wobec przetwarzania danych opartego na prawnie uzasadnionym interesie Administratora.',
                                'Prawo do wniesienia skargi do organu nadzorczego – Użytkownik ma prawo złożyć skargę do Prezesa Urzędu Ochrony Danych Osobowych (PUODO), ul. Stawki 2, 00-193 Warszawa.',
                            ]}
                        />
                        <p className='mt-3 text-sm text-grey'>
                            W celu realizacji powyższych praw należy
                            skontaktować się z Administratorem drogą
                            elektroniczną.
                        </p>
                    </Section>

                    <Section title='VI. Udostępnianie danych osobowych'>
                        <BulletList
                            items={[
                                'Dane osobowe Użytkowników nie są sprzedawane ani udostępniane podmiotom trzecim w celach marketingowych.',
                                'Nazwa użytkownika jest widoczna publicznie w rankingach Typera.',
                                'Dane mogą być udostępniane podmiotom świadczącym usługi na rzecz Administratora (np. hosting, utrzymanie infrastruktury), na podstawie umów powierzenia przetwarzania danych.',
                                'Dane mogą zostać udostępnione organom państwowym na podstawie obowiązujących przepisów prawa.',
                            ]}
                        />
                    </Section>

                    <Section title='VII. Pliki cookies'>
                        <p className='mb-3 text-sm'>
                            Serwis wykorzystuje pliki cookies (ciasteczka) w
                            celu zapewnienia prawidłowego działania oraz
                            poprawy jakości usług.
                        </p>

                        <SubSection title='Rodzaje wykorzystywanych plików cookies:'>
                            <BulletList
                                items={[
                                    'Cookies niezbędne – wymagane do prawidłowego funkcjonowania Serwisu, w tym utrzymania sesji zalogowanego użytkownika.',
                                    'Cookies funkcjonalne – zapamiętujące preferencje Użytkownika.',
                                    'Cookies analityczne – służące do zbierania anonimowych danych statystycznych o korzystaniu z Serwisu.',
                                ]}
                            />
                        </SubSection>

                        <p className='mt-3 text-sm'>
                            Użytkownik może w dowolnym momencie zmienić
                            ustawienia dotyczące plików cookies w swojej
                            przeglądarce internetowej, w tym zablokować ich
                            zapisywanie. Może to jednak wpłynąć na
                            funkcjonalność Serwisu.
                        </p>
                    </Section>

                    <Section title='VIII. Bezpieczeństwo danych'>
                        <BulletList
                            items={[
                                'Administrator stosuje odpowiednie środki techniczne i organizacyjne zapewniające ochronę przetwarzanych danych osobowych.',
                                'Hasła użytkowników są przechowywane wyłącznie w formie zaszyfrowanej (hashowanej).',
                                'Komunikacja między przeglądarką Użytkownika a serwerem Serwisu jest szyfrowana za pomocą protokołu HTTPS.',
                                'Dostęp do danych osobowych mają wyłącznie osoby upoważnione przez Administratora.',
                            ]}
                        />
                    </Section>

                    <Section title='IX. Przekazywanie danych do państw trzecich'>
                        <p className='text-sm'>
                            Administrator nie przekazuje danych osobowych
                            Użytkowników do państw trzecich (poza Europejski
                            Obszar Gospodarczy). W przypadku konieczności
                            takiego przekazania w przyszłości, Administrator
                            zapewni odpowiedni poziom ochrony danych zgodnie z
                            wymogami RODO.
                        </p>
                    </Section>

                    <Section title='X. Zmiany polityki prywatności'>
                        <BulletList
                            items={[
                                'Administrator zastrzega sobie prawo do wprowadzania zmian w Polityce Prywatności.',
                                'O wszelkich zmianach Użytkownicy zostaną poinformowani poprzez publikację zaktualizowanej wersji w Serwisie.',
                                'Korzystanie z Serwisu po wprowadzeniu zmian oznacza akceptację nowej treści Polityki Prywatności.',
                                'Aktualna wersja Polityki Prywatności jest zawsze dostępna pod adresem /privacy-policy.',
                            ]}
                        />
                    </Section>
                </div>
            </div>
        </div>
    );
}

function Section({
    title,
    children,
}: {
    title: string;
    children: React.ReactNode;
}) {
    return (
        <div className='rounded-xl border border-light-gray bg-white p-5 text-left shadow-sm md:p-8'>
            <h2 className='mb-4 border-b border-light-gray pb-3 text-base font-bold text-primary-dark md:text-lg'>
                {title}
            </h2>
            <div className='space-y-4'>{children}</div>
        </div>
    );
}

function SubSection({
    title,
    children,
}: {
    title: string;
    children: React.ReactNode;
}) {
    return (
        <div className='rounded-lg bg-primary-light p-4'>
            <h3 className='mb-2 text-sm font-bold text-primary-dark'>
                {title}
            </h3>
            {children}
        </div>
    );
}

function BulletList({ items }: { items: string[] }) {
    return (
        <ul className='space-y-2 pl-1'>
            {items.map((item, i) => (
                <li key={i} className='flex gap-2 text-sm'>
                    <span className='mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-accent-dark' />
                    <span>{item}</span>
                </li>
            ))}
        </ul>
    );
}
