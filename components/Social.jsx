import Link from "next/link";

import { FaGithub, FaLinkedinIn, FaTwitter, FaInstagram, FaFacebook} from "react-icons/fa";

const socials = [
    {icon: <FaGithub/>, path: 'https://github.com/Mohammad-Sami-Chowdhury'},
    {icon: <FaLinkedinIn/>, path: 'https://www.linkedin.com/in/mohammad-sami-chowdhury/'},
    {icon: <FaTwitter/>, path: 'https://x.com/Chowdhury_Sami_/'},
    {icon: <FaInstagram/>, path: 'https://www.instagram.com/chowdhury_sami_/'},
    {icon: <FaFacebook/>, path: 'https://www.facebook.com/chowdhurysami69'},

];

const Social = ({containerStyles, iconStyles}) => {
  return (
    <div className={containerStyles}>
        {socials.map((item, index) => {
            return (
                <Link key={index} href={item.path} className={iconStyles}>
                {item.icon}
            </Link>
            );
        })}
    </div>
  );
};

export default Social;