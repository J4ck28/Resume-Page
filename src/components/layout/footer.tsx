'use client'

import Link from "next/link"
import Image from "next/image"
import { BriefcaseBusiness, MapPin, Phone, Mail } from "lucide-react"
import { getDictionaryAsync } from "@/lib/dictionary"
import { HuntierLogo } from "@/components/shared/huntier-logo"
import { useState, useEffect } from "react"

interface FooterProps {
  lang: string
}

export function Footer({ lang }: FooterProps) {
  const [dictionary, setDictionary] = useState<any>(null)

  useEffect(() => {
    const loadTranslations = async () => {
      const dict = await getDictionaryAsync(lang)
      setDictionary(dict)
    }
    loadTranslations()
  }, [lang])

  if (!dictionary) {
    return null // Or a loading skeleton
  } 

  return (
    <footer className="border-t bg-background relative">
      <div className="absolute inset-0 opacity-20 dark:opacity-10 pointer-events-none"></div>
      
      <div className="container max-w-7xl mx-auto pt-12 pb-8 px-4 relative z-0">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 mb-10">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <HuntierLogo 
                width={120} 
                height={30} 
                className="h-8 w-auto object-contain"
              />
            </div>
            <p className="text-sm text-muted-foreground mb-4 max-w-xs">
              {dictionary.footer?.description}
            </p>
          </div>
          
          <div>
            <h3 className="font-semibold mb-4">{dictionary.footer?.services}</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href={`/${lang}/jobs`} className="text-muted-foreground hover:text-emerald-600 transition-colors">
                  {dictionary.footer?.jobSearch}
                </Link>
              </li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-semibold mb-4">{dictionary.footer?.navigation}</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href={`/${lang}`} className="text-muted-foreground hover:text-emerald-600 transition-colors">
                  {dictionary.footer?.aboutUs}
                </Link>
              </li>
            </ul>
            
            <h3 className="font-semibold mb-4 mt-6">{dictionary.footer?.legal}</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href={`/${lang}/terms`} className="text-muted-foreground hover:text-emerald-600 transition-colors">
                  {dictionary.footer?.termsOfService}
                </Link>
              </li>
              <li>
                <Link href={`/${lang}/privacy`} className="text-muted-foreground hover:text-emerald-600 transition-colors">
                  {dictionary.footer?.privacy}
                </Link>
              </li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-semibold mb-4">{dictionary.footer?.contact?.title}</h3>
            <ul className="space-y-4 text-sm">
              <li>
                <div className="space-y-2">
                  <div className="flex items-start gap-2 text-muted-foreground">
                    <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0" />
                    <div>
                      <div className="font-medium text-foreground mb-1">Malaysia</div>
                      <div>{dictionary.footer?.contact?.malaysia?.address}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground ml-6">
                    <Phone className="h-4 w-4 flex-shrink-0" />
                    <a href={`tel:${dictionary.footer?.contact?.malaysia?.phone}`} className="hover:text-emerald-600 transition-colors">
                      {dictionary.footer?.contact?.malaysia?.phone}
                    </a>
                  </div>
                </div>
              </li>
              <li>
                <div className="space-y-2">
                  <div className="flex items-start gap-2 text-muted-foreground">
                    <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0" />
                    <div>
                      <div className="font-medium text-foreground mb-1">China</div>
                      <div>{dictionary.footer?.contact?.china?.address}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground ml-6">
                    <Phone className="h-4 w-4 flex-shrink-0" />
                    <a href={`tel:${dictionary.footer?.contact?.china?.phone}`} className="hover:text-emerald-600 transition-colors">
                      {dictionary.footer?.contact?.china?.phone}
                    </a>
                  </div>
                </div>
              </li>
              <li>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Mail className="h-4 w-4 flex-shrink-0" />
                  <a href={`mailto:${dictionary.footer?.contact?.email}`} className="hover:text-emerald-600 transition-colors">
                    {dictionary.footer?.contact?.email}
                  </a>
                </div>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="border-t pt-6 flex flex-col sm:flex-row items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex gap-3">
              <Link href="http://weixin.qq.com/r/mp/vBYwKGDEEz1srSRL90Ou" className="text-muted-foreground hover:text-emerald-600 transition-colors p-1 -m-1 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-900/20">
                <Image 
                  src="/wechat.png" 
                  alt="WeChat" 
                  width={16} 
                  height={16} 
                  className="h-4 w-4 object-contain" 
                  loading="lazy"
                />
                <span className="sr-only">{dictionary.footer?.social?.wechat || "WeChat"}</span>
              </Link>
              <Link href="https://www.xiaohongshu.com/user/profile/65348c46000000000d0042a9?xsec_token=YBsROtHr93oZVPv3ETJiSzFNm0mXqjOzbBC4iaVWYEBls%3D&xsec_source=app_share&xhsshare=CopyLink&appuid=5f9cd9d10000000001006f5d&apptime=1754629271&share_id=e120db08e6d740bbb28be30264f0c59d&share_channel=copy_link" className="text-muted-foreground hover:text-emerald-600 transition-colors p-1 -m-1 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-900/20">
                <Image 
                  src="/redbook.png" 
                  alt="RedBook" 
                  width={16} 
                  height={16}   
                  className="h-4 w-4 object-contain" 
                  loading="lazy"
                />
                <span className="sr-only">{dictionary.footer?.social?.redbook || "RedBook"}</span>
              </Link>
              <Link href="https://www.instagram.com/huntier2025?igsh=MTJ0aTdnMDd0bXluag==" className="text-muted-foreground hover:text-emerald-600 transition-colors p-1 -m-1 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-900/20">
                <Image 
                  src="/instagram.png" 
                  alt="Instagram" 
                  width={16} 
                  height={16} 
                  className="h-4 w-4 object-contain" 
                  loading="lazy"
                />
                <span className="sr-only">{dictionary.footer?.social?.instagram || "Instagram"}</span>
              </Link>
            </div>
          </div>
          <p className="text-sm text-muted-foreground text-center flex-1 mt-4 sm:mt-0">
            {dictionary.footer?.copyright?.replace("{year}", new Date().getFullYear().toString())}
          </p>
          <div className="flex gap-4 mt-4 sm:mt-0">
            <Link href={`/${lang}`} className="text-xs hover:text-emerald-600 transition-colors text-muted-foreground">
              {dictionary.footer?.homepage}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
