import Image from "next/image";

export default function HeaderCacaoExpress () {
    
    return (
      
        <> 
        <header className="">
          <div>
            <Image
              src="/CE_LOGO1.svg"
              alt="Cacao Express"
              width={327}
              height={175}
              loading="eager"
              className="h-16 w-auto"
            />
          </div>
          <div>
            <nav>
              <ul>
                <li><a href="/" >Inicio</a></li>
                <li><a href="/login" >Login</a></li>
                <li><a href="/" >Contacto</a></li>
              </ul>
            </nav>
          </div>
        </header>
        
        </>
    );
}