import React from 'react';
import {Heart} from 'lucide-react';
import {useAuth} from '../context/AuthContext';
import {useAuthModal} from '../context/AuthModalContext';
import {useFavorites} from '../context/FavoritesContext';
export const FavoriteButton:React.FC<{productId:string;className?:string}>=({productId,className=''})=>{const {user}=useAuth();const {openAuthModal}=useAuthModal();const {ids,toggle}=useFavorites();const active=ids.has(productId);return <button type="button" aria-label={active?'Remove from favorites':'Add to favorites'} aria-pressed={active} onClick={e=>{e.preventDefault();e.stopPropagation();if(!user){openAuthModal('/favorites');return}void toggle(productId)}} className={`inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-[#6B1D2F] shadow-sm ${className}`}><Heart className="h-5 w-5" fill={active?'currentColor':'none'}/></button>};
