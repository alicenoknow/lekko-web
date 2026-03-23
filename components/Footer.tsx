import Link from 'next/link';
import { FaGithub } from 'react-icons/fa';

const currentYear = new Date().getFullYear();
const license = 'Wszystkie prawa zastrzeżone';

const founder = { name: 'Krystian Wieteska' };

const creators = [
    { name: 'Alicja Niewiadomska', github: 'https://github.com/alicenoknow' },
    { name: 'Filip Juza', github: 'https://github.com/filipio' },
];

const Footer = () => (
    <footer className='bg-accent-light z-[3] flex flex-col items-center justify-center gap-2 p-4 text-xs uppercase shadow-[0_-2px_16px_rgba(0,0,0,0.12)] md:flex-row md:justify-evenly md:text-base'>
        <div className='text-center md:text-left'>
            <p>{founder.name}</p>
            <p>
                © {currentYear} {license}
            </p>
        </div>

        <div className='flex flex-col items-center gap-1'>
            <Link href='/terms-of-service' className='hover:text-grey'>
                Regulamin
            </Link>
            <Link href='/privacy-policy' className='hover:text-grey'>
                Polityka prywatności
            </Link>
        </div>

        <div className='flex flex-col items-center md:ml-8 md:items-start'>
            <ul className='space-y-1'>
                {creators.map((creator) => (
                    <li key={creator.name}>
                        <a
                            href={creator.github}
                            target='_blank'
                            rel='noopener noreferrer'
                            className='flex items-center gap-2 hover:text-grey'
                        >
                            <FaGithub /> {creator.name}
                        </a>
                    </li>
                ))}
            </ul>
        </div>
    </footer>
);

export default Footer;
