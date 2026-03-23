export default function TermsOfServicePage() {
    return (
        <div className='common-page-wrapper'>
            <div className='common-page-content'>
                <h1 className='common-page-title mb-8 text-center'>
                    Regulamin serwisu
                </h1>

                <div className='space-y-6'>
                    <Section title='I. Pojęcia ogólne'>
                        <ul className='space-y-3'>
                            <DefinitionItem term='Regulamin'>
                                niniejszy dokument normujący zasady korzystania
                                z Serwisu.
                            </DefinitionItem>
                            <DefinitionItem term='Serwis'>
                                platforma internetowa
                                &quot;Lekkoatletawka&quot;, dostępna pod adresem
                                https://lekkoatletawka.eu/.
                            </DefinitionItem>
                            <DefinitionItem term='Usługodawca'>
                                osoba fizyczna &quot;Filip Juza&quot;.
                            </DefinitionItem>
                            <DefinitionItem term='Usługobiorca'>
                                każda osoba fizyczna, która uzyskuje dostęp do
                                Serwisu i korzysta z udostępnianych usług.
                            </DefinitionItem>
                            <DefinitionItem term='Wydarzenie'>
                                konkurs lekkoatletyczny utworzony w Serwisie, w
                                ramach którego Usługobiorcy mogą odpowiadać na
                                pytania typera.
                            </DefinitionItem>
                            <DefinitionItem term='Typer'>
                                funkcjonalność Serwisu pozwalająca Usługobiorcom
                                na typowanie wyników wydarzeń lekkoatletycznych
                                poprzez odpowiadanie na pytania w ramach
                                Wydarzeń.
                            </DefinitionItem>
                            <DefinitionItem term='Komunikacja Drogą Elektroniczną'>
                                wszelka wymiana informacji za pośrednictwem
                                poczty elektronicznej (e-mail) i formularzy
                                online dostępnych w Serwisie.
                            </DefinitionItem>
                        </ul>
                    </Section>

                    <Section title='II. Postanowienia ogólne'>
                        <BulletList
                            items={[
                                'Regulamin określa zasady działania i użytkowania Serwisu oraz obowiązki i prawa Usługobiorców i Usługodawcy wynikające z korzystania z Serwisu.',
                                'Przedmiotem usług Usługodawcy jest udostępnianie nieodpłatnych funkcjonalności Serwisu, pozwalających Usługobiorcom na uczestnictwo w konkursach typowania wyników wydarzeń lekkoatletycznych, przeglądanie rankingów oraz dostęp do treści związanych z lekkoatletyką.',
                                'Wszelkie informacje publikowane w Serwisie mają charakter ogólny i rozrywkowy. Usługodawca nie ponosi odpowiedzialności za sposób ich wykorzystania.',
                                'Usługobiorca ponosi pełną odpowiedzialność za stosowanie materiałów dostępnych w Serwisie i korzystanie z nich zgodnie z właściwymi przepisami prawa.',
                                'Usługodawca nie odpowiada za ewentualne straty czy szkody związane z użytkowaniem Serwisu. Wszelkie działania podejmowane przez Usługobiorcę w Serwisie odbywają się na jego wyłączne ryzyko.',
                            ]}
                        />
                    </Section>

                    <Section title='III. Warunki używania Serwisu'>
                        <BulletList
                            items={[
                                'Korzystanie z Serwisu jest dobrowolne i nie wiąże się z opłatami.',
                                'Usługobiorcy zobligowani są do zapoznania się z Regulaminem i pełnej jego akceptacji, jeśli chcą kontynuować korzystanie z Serwisu.',
                                'Zakazane jest wykorzystywanie danych osobowych pozyskanych za pośrednictwem Serwisu w celach marketingowych bez zgody.',
                            ]}
                        />

                        <SubSection title='Wymagania techniczne korzystania z Serwisu:'>
                            <BulletList
                                items={[
                                    'urządzenie wyposażone w wyświetlacz umożliwiający obsługę stron WWW,',
                                    'dostęp do Internetu,',
                                    'przeglądarka internetowa zgodna ze standardami Konsorcjum W3C i obsługująca HTML5,',
                                    'włączona obsługa skryptów JavaScript,',
                                    'włączona obsługa plików Cookie.',
                                ]}
                            />
                        </SubSection>

                        <SubSection title='Zabrania się podejmowania działań, ręcznie lub przy użyciu oprogramowania, które prowadzą do:'>
                            <BulletList
                                items={[
                                    'dokonania dekompilacji i analizy kodu źródłowego bez pisemnej zgody,',
                                    'generowania nadmiernego obciążenia serwera Serwisu,',
                                    'wykrywania luk w zabezpieczeniach i konfiguracji serwera bez pisemnej zgody,',
                                    'wgrywania i injekcji jakiegokolwiek szkodliwego kodu, skryptów lub programów,',
                                    'prób śledzenia lub kradzieży danych Usługobiorców bądź Usługodawcy,',
                                    'ingerowania w działanie Serwisu w sposób uniemożliwiający lub utrudniający korzystanie z niego.',
                                ]}
                            />
                        </SubSection>

                        <p className='mt-3 text-sm text-grey'>
                            W przypadku wykrycia incydentu cyberbezpieczeństwa
                            lub naruszenia RODO, należy niezwłocznie
                            poinformować Usługodawcę, aby umożliwić szybką
                            reakcję i zabezpieczenie interesów wszystkich
                            Usługobiorców.
                        </p>
                    </Section>

                    <Section title='IV. Warunki oraz zasady rejestracji'>
                        <BulletList
                            items={[
                                'Przeglądanie treści Serwisu nie wymaga rejestracji.',
                                'Uczestnictwo w Typerze oraz dostęp do pełnych funkcjonalności Serwisu wymaga posiadania konta i zalogowania.',
                                'Rejestracja w Serwisie jest dobrowolna i bezpłatna.',
                                'Każdy Usługobiorca może mieć tylko jedno konto w Serwisie.',
                                'Rejestracja wymaga podania nazwy użytkownika, adresu e-mail oraz hasła, a następnie potwierdzenia rejestracji poprzez kliknięcie w link aktywacyjny wysłany na podany adres e-mail.',
                                'Rejestracja oznacza zgodę Usługobiorcy na przetwarzanie jego danych osobowych w zakresie wprowadzonym do Serwisu podczas procesu rejestracji oraz w trakcie późniejszych zmian lub usuwania danych.',
                                'Usługodawca zastrzega sobie prawo do zawieszania lub usuwania kont Usługobiorców, jeśli naruszają oni Regulamin, dopuszczają się działań niezgodnych z prawem lub zasadami współżycia społecznego.',
                                'Usługodawca może w dowolnym momencie modyfikować zakres dostępnych usług w Serwisie, wprowadzać nowe, czasowo je zawieszać lub ograniczać dostęp, według własnego uznania i bez konieczności akceptacji ze strony Usługobiorców.',
                            ]}
                        />

                        <SubSection title='Zasady bezpieczeństwa konta:'>
                            <BulletList
                                items={[
                                    'Zabronione jest udostępnianie loginu i hasła do konta osobom trzecim.',
                                    'Usługodawca nigdy nie prosi Usługobiorcy o hasło do konta.',
                                ]}
                            />
                        </SubSection>

                        <SubSection title='Usuwanie konta:'>
                            <BulletList
                                items={[
                                    'Usługobiorca może w dowolnym momencie usunąć swoje konto w Serwisie.',
                                    'Usunięcie konta prowadzi do usunięcia danych identyfikacyjnych Usługobiorcy oraz anonimizacji nazwy użytkownika i adresu e-mail.',
                                ]}
                            />
                        </SubSection>
                    </Section>

                    <Section title='V. Zasady uczestnictwa w Typerze'>
                        <BulletList
                            items={[
                                'Uczestnictwo w Typerze wymaga posiadania konta w Serwisie i zalogowania.',
                                'W ramach Typera Usługobiorcy mogą odpowiadać na pytania dotyczące wydarzeń lekkoatletycznych, typując m.in. zawodników, kraje lub wartości liczbowe.',
                                'Odpowiedzi na pytania można przesyłać wyłącznie przed upływem terminu (deadline) określonego dla danego pytania lub Wydarzenia.',
                                'Po upływie terminu odpowiedzi nie mogą być zmieniane ani usuwane.',
                                'Za poprawne odpowiedzi Usługobiorca otrzymuje punkty, których liczba jest określona przy każdym pytaniu.',
                                'Wyniki i rankingi są generowane automatycznie na podstawie udzielonych odpowiedzi i poprawnych rozwiązań ustalonych przez administratora.',
                                'Typer ma charakter wyłącznie rozrywkowy i nie wiąże się z nagrodami pieniężnymi ani rzeczowymi, chyba że Usługodawca wyraźnie stanowi inaczej w opisie konkretnego Wydarzenia.',
                                'Usługodawca zastrzega sobie prawo do modyfikacji, zawieszenia lub usunięcia dowolnego Wydarzenia w każdym momencie.',
                                'Zabronione jest korzystanie z automatycznych narzędzi lub skryptów w celu udzielania odpowiedzi w Typerze.',
                            ]}
                        />
                    </Section>

                    <Section title='VI. Rankingi'>
                        <BulletList
                            items={[
                                'Serwis udostępnia rankingi prezentujące wyniki Usługobiorców w Typerze.',
                                'Rankingi mogą być wyświetlane w formie ogólnej (obejmującej wszystkie Wydarzenia) lub w formie szczegółowej dla poszczególnych Wydarzeń.',
                                'Nazwa użytkownika Usługobiorcy jest widoczna publicznie w rankingach.',
                                'Usługodawca nie ponosi odpowiedzialności za ewentualne błędy w naliczaniu punktów wynikające z problemów technicznych. W przypadku wykrycia nieprawidłowości, Usługodawca dołoży starań, aby je niezwłocznie skorygować.',
                            ]}
                        />
                    </Section>

                    <Section title='VII. Gromadzenie danych o Usługobiorcach'>
                        <p className='mb-4 text-sm'>
                            Ze względów prawnych i bezpieczeństwa oraz w celu
                            świadczenia usług zgodnie z prawem, Serwis gromadzi
                            i przetwarza wybrane informacje o Usługobiorcach.
                        </p>

                        <SubSection title='Dane zbierane automatycznie:'>
                            <p className='mb-2 text-sm'>
                                Serwis gromadzi w sposób automatyczny dane
                                techniczne i statystyczne, takie jak:
                            </p>
                            <BulletList
                                items={[
                                    'adres IP,',
                                    'typ przeglądarki,',
                                    'rozdzielczość ekranu,',
                                    'przybliżona lokalizacja,',
                                    'otwierane podstrony,',
                                    'czas spędzony na konkretnych podstronach,',
                                    'rodzaj systemu operacyjnego,',
                                    'język przeglądarki.',
                                ]}
                            />
                        </SubSection>

                        <SubSection title='Dane zbierane podczas rejestracji:'>
                            <p className='text-sm'>
                                Nazwa użytkownika, adres e-mail. U zalogowanych
                                Usługobiorców w plikach cookies mogą być
                                zapisywane informacje powiązane z
                                identyfikatorem konta.
                            </p>
                        </SubSection>

                        <SubSection title='Dane zbierane w ramach Typera:'>
                            <p className='text-sm'>
                                Odpowiedzi udzielone na pytania w ramach
                                Wydarzeń, uzyskane punkty, pozycja w rankingach.
                            </p>
                        </SubSection>
                    </Section>

                    <Section title='VIII. Prawa autorskie'>
                        <BulletList
                            items={[
                                'Właścicielem Serwisu oraz praw autorskich do jego zawartości jest Usługodawca.',
                                'Wybrane treści zamieszczone w Serwisie chronione są prawami autorskimi innych podmiotów i wykorzystywane na podstawie udzielonych licencji lub licencji darmowych.',
                                'Na podstawie Ustawy z dnia 4 lutego 1994 r. o prawie autorskim zabronione jest kopiowanie, powielanie lub przechowywanie treści i materiałów dostępnych w Serwisie bez uzyskania pisemnej zgody właściciela praw.',
                            ]}
                        />
                    </Section>

                    <Section title='IX. Zmiany Regulaminu'>
                        <BulletList
                            items={[
                                'Postanowienia Regulaminu mogą ulec modyfikacji przez Usługodawcę w dowolnym momencie.',
                                'Informacja o zmianie Regulaminu zostanie rozesłana zarejestrowanym Usługobiorcom drogą elektroniczną.',
                                'W przypadku Usługobiorców niezarejestrowanych, zmiany wchodzą w życie natychmiast po ich publikacji w Serwisie.',
                                'W przypadku Usługobiorców zarejestrowanych przed zmianą Regulaminu, nowe postanowienia zaczynają obowiązywać po upływie 7 dni od publikacji.',
                                'Korzystanie z Serwisu po wprowadzeniu zmian w Regulaminie jest równoznaczne z ich pełną akceptacją.',
                            ]}
                        />
                    </Section>

                    <Section title='X. Postanowienia końcowe'>
                        <BulletList
                            items={[
                                'Usługodawca nie odpowiada w zakresie dozwolonym przez prawo za treści publikowane przez Usługobiorców, w tym za ich rzetelność i legalność.',
                                'Usługodawca dokłada starań, by Serwis działał nieprzerwanie, jednak nie ponosi odpowiedzialności za przerwy wynikłe z przyczyn niezależnych, w tym działania siły wyższej czy zewnętrznego oprogramowania.',
                                'Usługodawca zastrzega sobie prawo do modyfikacji zawartości Serwisu, włączając w to funkcje i treści, w dowolnym czasie bez powiadamiania Usługobiorców.',
                                'Usługodawca może czasowo wyłączyć Serwis w celu przeprowadzenia prac konserwacyjnych, ulepszeń lub w innym uzasadnionym celu.',
                                'Usługodawca zastrzega sobie prawo do trwałego wyłączenia Serwisu bez wcześniejszej notyfikacji.',
                                'Usługodawca może przenieść w części lub w całości prawa i obowiązki związane z Serwisem na inne podmioty, bez konieczności uzyskania zgody Usługobiorców.',
                                'Aktualne i archiwalne wersje Regulaminu dostępne są w Serwisie na podstronie /terms-of-service.',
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

function DefinitionItem({
    term,
    children,
}: {
    term: string;
    children: React.ReactNode;
}) {
    return (
        <li className='flex flex-col gap-0.5 border-b border-light-gray pb-3 last:border-0 last:pb-0'>
            <span className='text-sm font-bold text-accent-dark'>{term}</span>
            <span className='text-sm text-primary-dark'>{children}</span>
        </li>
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
