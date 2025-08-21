"use client"

import { motion } from "framer-motion"
import { Card } from "@/components/ui/card"
import { FullCalendarComponent } from "@/components/dashboard/full-calendar"
import { RealMap } from "@/components/dashboard/real-map"
import { CalendarIcon, MapPinIcon } from "@/components/ui/custom-icons"

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 }
}

const stagger = {
  animate: {
    transition: {
      staggerChildren: 0.1
    }
  }
}

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="container mx-auto px-6 py-8">
        {/* Header Section */}
        

        {/* Professional Calendar - Full Width */}
        <motion.div 
          variants={fadeInUp}
          initial="initial"
          animate="animate"
        >
          <Card className="p-6 bg-white/80 backdrop-blur-sm border-0 shadow-xl">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <CalendarIcon className="h-11 w-11" />
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">Calendário de Eventos</h2>
                  <p className="text-sm text-gray-500">Gerencie seus eventos com visualizações profissionais</p>
                </div>
              </div>
            </div>
            
            <FullCalendarComponent />
          </Card>
        </motion.div>

        {/* Interactive Map Section */}
        <motion.div 
          className="mt-8"
          variants={fadeInUp}
          initial="initial"
          animate="animate"
        >
          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl overflow-hidden">
            <div className="p-6 pb-4">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <MapPinIcon className="h-11 w-11" />
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900">Mapa de Eventos</h2>
                    <p className="text-sm text-gray-500">Localização dos eventos em São Luís - MA</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="px-6 pb-6">
              <RealMap />
            </div>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}
